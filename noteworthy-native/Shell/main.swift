// Native macOS shell for Notation Station: window, menus, file open/save panels,
// and double-click / drag-to-Dock file opening. The score engine lives in web/ (JS).
import Cocoa
import WebKit
import UniformTypeIdentifiers
import AVFoundation
import AudioToolbox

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
    func note(_ midi: UInt8, patch: UInt8, ch: UInt8) {
        guard ready, let s = synth else { return }
        s.sendProgramChange(patch, onChannel: ch)
        s.startNote(midi, withVelocity: 96, onChannel: ch)
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.45) { s.stopNote(midi, onChannel: ch) }
    }
}

final class AppDelegate: NSObject, NSApplicationDelegate, WKScriptMessageHandler, WKNavigationDelegate {
    var window: NSWindow!
    var web: WKWebView!
    var pending: [URL] = []
    var pageLoaded = false
    let audio = GMAudio()

    func applicationDidFinishLaunching(_ notification: Notification) {
        buildMenu()
        let config = WKWebViewConfiguration()
        config.userContentController.add(self, name: "native")
        config.mediaTypesRequiringUserActionForPlayback = []
        web = WKWebView(frame: .zero, configuration: config)
        web.navigationDelegate = self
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
            case "mute":
                let m = (body["m"] as? [Any])?.map { ($0 as? Bool) ?? (($0 as? Int) ?? 0 != 0) } ?? []
                let ch = (body["ch"] as? [Any])?.map { ($0 as? Int) ?? 0 } ?? []
                audio.setMutes(m, channels: ch)
            case "note":
                audio.note(UInt8(truncatingIfNeeded: (body["midi"] as? Int) ?? 60), patch: UInt8(truncatingIfNeeded: (body["patch"] as? Int) ?? 0), ch: UInt8(truncatingIfNeeded: (body["ch"] as? Int) ?? 0))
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
