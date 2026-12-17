// Native macOS shell for Notation Station: window, menus, file open/save panels,
// and double-click / drag-to-Dock file opening. The score engine lives in web/ (JS).
import Cocoa
import WebKit
import UniformTypeIdentifiers
import AVFoundation
import AudioToolbox
import CoreMIDI

/// General MIDI playback through Apple's built-in DLS sound bank (multi-timbral MIDISynth).
final class GMAudio {
    let engine = AVAudioEngine()
    var synth: AVAudioUnitMIDIInstrument?
    var sequencer: AVAudioSequencer?
    var ready = false
    static let bank = URL(fileURLWithPath: "/System/Library/Components/CoreAudio.component/Contents/Resources/gs_instruments.dls")

    func start(_ done: @escaping (Bool) -> Void) {
        let desc = AudioComponentDescription(componentType: kAudioUnitType_MusicDevice,
                                             componentSubType: kAudioUnitSubType_MIDISynth,
                                             componentManufacturer: kAudioUnitManufacturer_Apple,
                                             componentFlags: 0, componentFlagsMask: 0)
        AVAudioUnit.instantiate(with: desc, options: []) { [self] unit, _ in
            guard let u = unit as? AVAudioUnitMIDIInstrument else { done(false); return }
            var url = GMAudio.bank as CFURL
            let st = AudioUnitSetProperty(u.audioUnit, AudioUnitPropertyID(kMusicDeviceProperty_SoundBankURL),
                                          AudioUnitScope(kAudioUnitScope_Global), 0, &url,
                                          UInt32(MemoryLayout<CFURL>.size))
            if st != noErr { NSLog("GM bank load failed: \(st)") }
            engine.attach(u)
            engine.connect(u, to: engine.mainMixerNode, format: nil)
            do { try engine.start() } catch { NSLog("engine: \(error)"); done(false); return }
            synth = u; ready = true; done(true)
        }
    }

    func play(smf: Data, from: Double) {
        guard ready, let synth = synth else { return }
        stop()
        let seq = AVAudioSequencer(audioEngine: engine)
        do { try seq.load(from: smf, options: []) } catch { NSLog("smf: \(error)"); return }
        for t in seq.tracks { t.destinationAudioUnit = synth }
        seq.prepareToPlay()
        seq.currentPositionInSeconds = from
        do { try seq.start() } catch { NSLog("seq: \(error)") }
        sequencer = seq
    }
    // live mute/un-mute: tracks follow the staves in order (a leading conductor track may or may not be listed, so align from the end)
    func setMutes(_ m: [Bool], channels: [Int]) {
        guard let seq = sequencer, let s = synth else { return }
        let off = max(0, seq.tracks.count - m.count)
        for (i, muted) in m.enumerated() where i + off < seq.tracks.count {
            if seq.tracks[i + off].isMuted != muted {
                seq.tracks[i + off].isMuted = muted
                if muted, i < channels.count { s.sendController(123, withValue: 0, onChannel: UInt8(truncatingIfNeeded: channels[i])) }   // release notes already sounding
            }
        }
    }
    func stop() {
        sequencer?.stop(); sequencer = nil
        guard let s = synth else { return }
        for ch in 0..<16 { s.sendController(123, withValue: 0, onChannel: UInt8(ch)) }
    }
    /// a held key from an external keyboard: sounds until the key is released
    func keyOn(_ midi: UInt8, patch: UInt8, ch: UInt8, vel: UInt8) {
        guard ready, let s = synth else { return }
        s.sendProgramChange(patch, onChannel: ch)
        s.startNote(midi, withVelocity: max(1, vel), onChannel: ch)
    }
    func keyOff(_ midi: UInt8, ch: UInt8) {
        guard ready, let s = synth else { return }
        s.stopNote(midi, onChannel: ch)
    }
    func note(_ midi: UInt8, patch: UInt8, ch: UInt8) {
        guard ready, let s = synth else { return }
        s.sendProgramChange(patch, onChannel: ch)
        s.startNote(midi, withVelocity: 96, onChannel: ch)
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.45) { s.stopNote(midi, onChannel: ch) }
    }
}


/// MIDI keyboards through CoreMIDI: every source the Mac knows (USB class-compliant devices, Bluetooth LE MIDI once paired,
/// network sessions, virtual ports such as the IAC Driver or a DAW) is listened to, all channels at once, and sources that
/// appear or disappear later (plugging in, waking, pairing) are picked up automatically. The port asks for MIDI 1.0
/// messages in UMP form, so CoreMIDI itself converts MIDI 2.0 devices; MIDI 2.0 words are still decoded in case one slips by.
final class MIDIInput {
    private var client = MIDIClientRef()
    private var port = MIDIPortRef()
    private var connected: [MIDIEndpointRef: String] = [:]
    var send: (String) -> Void = { _ in }
    private(set) var started = false
    private var lastNames: [String]? = nil

    func start() {
        if started { refresh(force: true); return }
        started = true
        let c = MIDIClientCreateWithBlock("Notation Station" as CFString, &client) { [weak self] note in
            switch note.pointee.messageID {
            case .msgSetupChanged, .msgObjectAdded, .msgObjectRemoved, .msgPropertyChanged:
                DispatchQueue.main.async { self?.refresh(force: false) }
            default: break
            }
        }
        if c != noErr { NSLog("MIDI client: \(c)"); started = false; send("window.nwcMidiDevices && nwcMidiDevices([], 'CoreMIDI could not start (\(c))')"); return }
        let p = MIDIInputPortCreateWithProtocol(client, "Notation Station Input" as CFString, ._1_0, &port) { [weak self] list, _ in
            self?.receive(list)
        }
        if p != noErr { NSLog("MIDI port: \(p)") }
        refresh(force: true)
    }

    private func name(of obj: MIDIObjectRef) -> String {
        var cf: Unmanaged<CFString>?
        if MIDIObjectGetStringProperty(obj, kMIDIPropertyDisplayName, &cf) == noErr, let s = cf?.takeRetainedValue() { return s as String }
        if MIDIObjectGetStringProperty(obj, kMIDIPropertyName, &cf) == noErr, let s = cf?.takeRetainedValue() { return s as String }
        return "MIDI device"
    }

    func refresh(force: Bool) {
        guard started else { return }
        var present: [MIDIEndpointRef: String] = [:]
        for i in 0..<MIDIGetNumberOfSources() {
            let src = MIDIGetSource(i)
            var offline: Int32 = 0
            MIDIObjectGetIntegerProperty(src, kMIDIPropertyOffline, &offline)
            if offline != 0 { continue }
            present[src] = name(of: src)
        }
        for (src, _) in connected where present[src] == nil { MIDIPortDisconnectSource(port, src); connected[src] = nil }
        for (src, nm) in present where connected[src] == nil {
            if MIDIPortConnectSource(port, src, nil) == noErr { connected[src] = nm }
        }
        let names = connected.values.sorted()
        if force || lastNames != names {
            lastNames = names
            if let d = try? JSONSerialization.data(withJSONObject: names), let j = String(data: d, encoding: .utf8) {
                send("window.nwcMidiDevices && nwcMidiDevices(\(j))")
            }
        }
    }

    private static let wordsFor: [Int] = [1, 1, 1, 2, 2, 4, 1, 1, 2, 2, 2, 3, 3, 4, 4, 4]   // UMP message type -> size in 32-bit words

    private func receive(_ list: UnsafePointer<MIDIEventList>) {
        var out: [String] = []
        for packet in list.unsafeSequence() {
            let count = Int(packet.pointee.wordCount)
            withUnsafeBytes(of: packet.pointee.words) { raw in
                let w = raw.bindMemory(to: UInt32.self)
                var i = 0
                while i < count {
                    let word = w[i]
                    let type = Int((word >> 28) & 0xF)
                    let size = MIDIInput.wordsFor[type]
                    if type == 0x2 {            // MIDI 1.0 channel voice message
                        let status = Int((word >> 16) & 0xF0), d1 = Int((word >> 8) & 0x7F), d2 = Int(word & 0x7F)
                        switch status {
                        case 0x90: out.append(d2 > 0 ? "nwcMidiIn(1,\(d1),\(d2))" : "nwcMidiIn(0,\(d1),0)")
                        case 0x80: out.append("nwcMidiIn(0,\(d1),0)")
                        case 0xB0: out.append("nwcMidiIn(2,\(d1),\(d2))")
                        case 0xE0: out.append("nwcMidiIn(3,\(d1 | (d2 << 7)),0)")
                        default: break
                        }
                    } else if type == 0x4, i + 1 < count {   // MIDI 2.0 channel voice message (64-bit)
                        let status = Int((word >> 16) & 0xF0), idx = Int((word >> 8) & 0x7F), w2 = w[i + 1]
                        switch status {
                        case 0x90: let v = Int(w2 >> 25); out.append(v > 0 ? "nwcMidiIn(1,\(idx),\(v))" : "nwcMidiIn(1,\(idx),1)")
                        case 0x80: out.append("nwcMidiIn(0,\(idx),0)")
                        case 0xB0: out.append("nwcMidiIn(2,\(idx),\(Int(w2 >> 25)))")
                        case 0xE0: out.append("nwcMidiIn(3,\(Int(w2 >> 18)),0)")
                        default: break
                        }
                    }
                    i += max(1, size)
                }
            }
        }
        if !out.isEmpty {
            let js = out.joined(separator: ";")
            DispatchQueue.main.async { self.send(js) }
        }
    }
}

final class AppDelegate: NSObject, NSApplicationDelegate, WKScriptMessageHandler, WKNavigationDelegate {
    var window: NSWindow!
    var web: WKWebView!
    var pending: [URL] = []
    var pageLoaded = false
    let audio = GMAudio()
    let midiIn = MIDIInput()

    func applicationDidFinishLaunching(_ notification: Notification) {
        buildMenu()
        let config = WKWebViewConfiguration()
        config.userContentController.add(self, name: "native")
        config.mediaTypesRequiringUserActionForPlayback = []
        web = WKWebView(frame: .zero, configuration: config)
        web.navigationDelegate = self
        midiIn.send = { [weak self] js in self?.web.evaluateJavaScript(js, completionHandler: nil) }
        window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 1180, height: 860),
                          styleMask: [.titled, .closable, .miniaturizable, .resizable],
                          backing: .buffered, defer: false)
        window.title = "Notation Station"
        window.contentView = web
        window.center()
        window.setFrameAutosaveName("MainWindow")
        window.makeKeyAndOrderFront(nil)
        guard let dir = Bundle.main.resourceURL?.appendingPathComponent("web") else { return }
        web.loadFileURL(dir.appendingPathComponent("index.html"), allowingReadAccessTo: dir)
        NSApp.activate(ignoringOtherApps: true)
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }

    // Finder double-click, "Open With", drop on Dock icon
    func application(_ application: NSApplication, open urls: [URL]) {
        pending.append(contentsOf: urls)
        flushPending()
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        pageLoaded = true
        audio.start { ok in DispatchQueue.main.async { self.web.evaluateJavaScript("window.nwcNativeAudio && nwcNativeAudio(\(ok))", completionHandler: nil) } }
        midiIn.start()   // listen from the start: a keyboard that is already connected (or plugged in later) switches MIDI input on by itself
        flushPending()
    }

    func flushPending() {
        guard pageLoaded, let url = pending.last else { return }
        pending.removeAll()
        openFile(url)
    }

    func openFile(_ url: URL) {
        guard let data = try? Data(contentsOf: url) else {
            NSSound.beep()
            return
        }
        let b64 = data.base64EncodedString()
        let name = (try? JSONSerialization.data(withJSONObject: [url.lastPathComponent]))
            .flatMap { String(data: $0, encoding: .utf8) } ?? "[\"song.nwc\"]"
        web.evaluateJavaScript("openFileB64(\(name)[0], '\(b64)')", completionHandler: nil)
        NSDocumentController.shared.noteNewRecentDocumentURL(url)
    }

    // Messages from the page
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let body = message.body as? [String: Any], let type = body["type"] as? String else { return }
        switch type {
        case "open": openDocument()
        case "save":
            let panel = NSSavePanel()
            panel.nameFieldStringValue = (body["name"] as? String) ?? "song.nwctxt"
            if let t = UTType(filenameExtension: "nwctxt") { panel.allowedContentTypes = [t] }
            if panel.runModal() == .OK, let url = panel.url, let text = body["text"] as? String {
                do { try text.write(to: url, atomically: true, encoding: .utf8) }
                catch { NSAlert(error: error).runModal() }
            }
        case "saveb64":
            let panel = NSSavePanel()
            panel.nameFieldStringValue = (body["name"] as? String) ?? "song.mid"
            if panel.runModal() == .OK, let url = panel.url, let b = body["b64"] as? String, let d = Data(base64Encoded: b) {
                do { try d.write(to: url) } catch { NSAlert(error: error).runModal() }
            }
        case "audio":
            switch body["op"] as? String ?? "" {
            case "play":
                if let b = body["midi"] as? String, let d = Data(base64Encoded: b) { audio.play(smf: d, from: (body["from"] as? Double) ?? 0) }
            case "stop": audio.stop()
            case "on":
                audio.keyOn(UInt8(truncatingIfNeeded: (body["midi"] as? Int) ?? 60), patch: UInt8(truncatingIfNeeded: (body["patch"] as? Int) ?? 0), ch: UInt8(truncatingIfNeeded: (body["ch"] as? Int) ?? 0), vel: UInt8(truncatingIfNeeded: (body["vel"] as? Int) ?? 96))
            case "off": audio.keyOff(UInt8(truncatingIfNeeded: (body["midi"] as? Int) ?? 60), ch: UInt8(truncatingIfNeeded: (body["ch"] as? Int) ?? 0))
            case "mute":
                let m = (body["m"] as? [Any])?.map { ($0 as? Bool) ?? (($0 as? Int) ?? 0 != 0) } ?? []
                let ch = (body["ch"] as? [Any])?.map { ($0 as? Int) ?? 0 } ?? []
                audio.setMutes(m, channels: ch)
            case "note":
                audio.note(UInt8(truncatingIfNeeded: (body["midi"] as? Int) ?? 60), patch: UInt8(truncatingIfNeeded: (body["patch"] as? Int) ?? 0), ch: UInt8(truncatingIfNeeded: (body["ch"] as? Int) ?? 0))
            default: break
            }
        case "midi":
            switch body["op"] as? String ?? "" {
            case "start": midiIn.start()
            case "bluetooth":
                // macOS pairs Bluetooth MIDI keyboards in Audio MIDI Setup (Window > Show MIDI Studio > Bluetooth)
                let url = URL(fileURLWithPath: "/System/Applications/Utilities/Audio MIDI Setup.app")
                NSWorkspace.shared.openApplication(at: url, configuration: NSWorkspace.OpenConfiguration(), completionHandler: nil)
            default: break
            }
        case "url": if let u = (body["url"] as? String).flatMap(URL.init(string:)) { NSWorkspace.shared.open(u) }
        case "quit": NSApp.terminate(nil)
        case "title":
            if let t = body["text"] as? String { window.title = t }
        default: break
        }
    }

    @objc func openDocument() {
        let panel = NSOpenPanel()
        panel.canChooseDirectories = false
        panel.allowsMultipleSelection = false
        panel.allowedContentTypes = ["nwc", "nwctxt", "txt"].compactMap { UTType(filenameExtension: $0) }
        if panel.runModal() == .OK, let url = panel.url { openFile(url) }
    }

    // The full File/Edit/View/Staff/Insert/Notes/Tools/Window/Help menu bar lives in the page (it is the
    // original program's menu, with its shortcuts). The native menu only carries the app menu and Window.
    func buildMenu() {
        let main = NSMenu()
        func submenu(_ title: String) -> NSMenu {
            let item = NSMenuItem(); main.addItem(item)
            let m = NSMenu(title: title); item.submenu = m
            return m
        }
        let app = submenu("Notation Station")
        app.addItem(NSMenuItem(title: "About Notation Station", action: #selector(NSApplication.orderFrontStandardAboutPanel(_:)), keyEquivalent: ""))
        app.addItem(.separator())
        app.addItem(NSMenuItem(title: "Hide Notation Station", action: #selector(NSApplication.hide(_:)), keyEquivalent: "h"))
        app.addItem(NSMenuItem(title: "Quit Notation Station", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q"))
        let win = submenu("Window")
        win.addItem(NSMenuItem(title: "Minimize", action: #selector(NSWindow.performMiniaturize(_:)), keyEquivalent: "m"))
        NSApp.windowsMenu = win
        NSApp.mainMenu = main
    }
}

let app = NSApplication.shared
let delegate = AppDelegate()
app.delegate = delegate
app.setActivationPolicy(.regular)
app.run()
