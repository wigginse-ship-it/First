// Native macOS shell for NoteWorthy Composer: window, menus, file open/save panels,
// and double-click / drag-to-Dock file opening. The score engine lives in web/ (JS).
import Cocoa
import WebKit
import UniformTypeIdentifiers

final class AppDelegate: NSObject, NSApplicationDelegate, WKScriptMessageHandler, WKNavigationDelegate {
    var window: NSWindow!
    var web: WKWebView!
    var pending: [URL] = []
    var pageLoaded = false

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
        window.title = "NoteWorthy Composer"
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
        case "title":
            if let t = body["text"] as? String { window.title = t }
        default: break
        }
    }

    func js(_ cmd: String) { web.evaluateJavaScript("window.nwcApp && nwcApp.cmd('\(cmd)')", completionHandler: nil) }
    @objc func menuNew() { js("new") }
    @objc func menuUndo() { js("undo") }
    @objc func menuRedo() { js("redo") }
    @objc func menuDelete() { js("del") }
    @objc func menuInfo() { js("info") }
    @objc func menuStaff() { js("staff") }

    @objc func menuOpen() { js("open") }

    @objc func openDocument() {
        let panel = NSOpenPanel()
        panel.canChooseDirectories = false
        panel.allowsMultipleSelection = false
        panel.allowedContentTypes = ["nwc", "nwctxt", "txt"].compactMap { UTType(filenameExtension: $0) }
        if panel.runModal() == .OK, let url = panel.url { openFile(url) }
    }

    @objc func saveDocument() {
        js("save")
    }

    @objc func togglePlay() {
        js("play")
    }

    func buildMenu() {
        let main = NSMenu()
        func add(_ menu: NSMenu, _ title: String, _ sel: Selector?, _ key: String = "", _ mods: NSEvent.ModifierFlags = .command, target: AnyObject? = nil) {
            let item = NSMenuItem(title: title, action: sel, keyEquivalent: key)
            item.keyEquivalentModifierMask = mods
            item.target = target
            menu.addItem(item)
        }
        func submenu(_ title: String) -> NSMenu {
            let item = NSMenuItem(); main.addItem(item)
            let m = NSMenu(title: title); item.submenu = m
            return m
        }
        let app = submenu("NoteWorthy Composer")
        add(app, "About NoteWorthy Composer", #selector(NSApplication.orderFrontStandardAboutPanel(_:)))
        app.addItem(.separator())
        add(app, "Hide NoteWorthy Composer", #selector(NSApplication.hide(_:)), "h")
        add(app, "Quit NoteWorthy Composer", #selector(NSApplication.terminate(_:)), "q")

        let file = submenu("File")
        add(file, "New", #selector(menuNew), "n", target: self)
        add(file, "Open…", #selector(menuOpen), "o", target: self)
        add(file, "Save as .nwctxt…", #selector(saveDocument), "s", target: self)
        file.addItem(.separator())
        add(file, "Close Window", #selector(NSWindow.performClose(_:)), "w")

        let edit = submenu("Edit")
        add(edit, "Undo", #selector(menuUndo), "z", target: self)
        add(edit, "Redo", #selector(menuRedo), "z", [.command, .shift], target: self)
        add(edit, "Song Info…", #selector(menuInfo), "i", target: self)
        add(edit, "Add Staff", #selector(menuStaff), "t", target: self)
        edit.addItem(.separator())
        add(edit, "Copy", #selector(NSText.copy(_:)), "c")
        add(edit, "Select All", #selector(NSText.selectAll(_:)), "a")

        let play = submenu("Play")
        add(play, "Play / Restart", #selector(togglePlay), "p", target: self)

        let win = submenu("Window")
        add(win, "Minimize", #selector(NSWindow.performMiniaturize(_:)), "m")
        NSApp.windowsMenu = win
        NSApp.mainMenu = main
    }
}

let app = NSApplication.shared
let delegate = AppDelegate()
app.delegate = delegate
app.setActivationPolicy(.regular)
app.run()
