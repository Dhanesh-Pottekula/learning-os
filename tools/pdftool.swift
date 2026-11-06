// pdftool — read PDFs on macOS without poppler, using Apple's PDFKit.
//
// Build once (binary is git-ignored, rebuild if missing):
//   swiftc -O tools/pdftool.swift -o tools/bin/pdftool
//
// Usage (all page numbers are 1-based PDF page indexes, NOT printed page numbers):
//   pdftool info    <pdf>                       page count, title, whether bookmarks exist
//   pdftool outline <pdf> [depth=2]             bookmark tree with pdf page numbers
//   pdftool text    <pdf> <from> [to]           extract text of a page range
//   pdftool find    <pdf> <needle> [maxPages]   list pages whose text contains needle
//   pdftool render  <pdf> <from> [to] [outDir]  save pages as PNG (for scanned PDFs), then Read the PNGs
//   pdftool ocr     <pdf> <from> [to]           recognise text on scanned pages (Apple Vision, offline)
import Foundation
import PDFKit
import AppKit
import Vision

func die(_ msg: String) -> Never {
  FileHandle.standardError.write((msg + "\n").data(using: .utf8)!)
  exit(1)
}

let args = Array(CommandLine.arguments.dropFirst())
guard args.count >= 2 else { die("usage: pdftool info|outline|text|find|render <pdf> ...") }
let cmd = args[0]
guard let doc = PDFDocument(url: URL(fileURLWithPath: args[1])) else { die("cannot open \(args[1])") }
let pageCount = doc.pageCount

func pageText(_ n: Int) -> String { doc.page(at: n - 1)?.string ?? "" }

func pageImage(_ n: Int, longSide: CGFloat = 1400) -> NSImage? {
  guard let page = doc.page(at: n - 1) else { return nil }
  let box = page.bounds(for: .mediaBox)
  let scale = longSide / max(box.width, box.height)
  return page.thumbnail(of: NSSize(width: box.width * scale, height: box.height * scale), for: .mediaBox)
}

func range(_ fromArg: Int, _ toArg: Int?) -> ClosedRange<Int> {
  let from = max(1, fromArg)
  let to = min(pageCount, toArg ?? from)
  guard from <= to else { die("bad page range \(fromArg)-\(toArg ?? fromArg) (pages=\(pageCount))") }
  return from...to
}

switch cmd {
case "info":
  let title = doc.documentAttributes?[PDFDocumentAttribute.titleAttribute] as? String ?? "-"
  let hasOutline = (doc.outlineRoot?.numberOfChildren ?? 0) > 0
  let sample = (1...min(5, pageCount)).map { pageText($0) }.joined()
  print("pages=\(pageCount) title=\(title) outline=\(hasOutline) textLayer=\(!sample.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)")

case "outline":
  let depth = args.count > 2 ? Int(args[2]) ?? 2 : 2
  guard let root = doc.outlineRoot, root.numberOfChildren > 0 else { print("(no outline — try `find` or read the Contents pages)"); break }
  func walk(_ node: PDFOutline, _ level: Int) {
    for i in 0..<node.numberOfChildren {
      guard let child = node.child(at: i) else { continue }
      let page = child.destination?.page.map { String(doc.index(for: $0) + 1) } ?? "?"
      let label = (child.label ?? "").replacingOccurrences(of: "\n", with: " ")
      print(String(repeating: "  ", count: level) + "- \(label) | pdf p\(page)")
      if level + 1 < depth { walk(child, level + 1) }
    }
  }
  walk(root, 0)

case "text":
  guard args.count >= 3, let from = Int(args[2]) else { die("usage: pdftool text <pdf> <from> [to]") }
  for n in range(from, args.count > 3 ? Int(args[3]) : nil) {
    print("===== pdf p\(n) =====")
    print(pageText(n))
  }

case "find":
  guard args.count >= 3 else { die("usage: pdftool find <pdf> <needle> [maxPages]") }
  let needle = args[2]
  let maxPages = args.count > 3 ? min(Int(args[3]) ?? pageCount, pageCount) : pageCount
  let maxHits = 40  // keep output small enough for an agent's context; narrow the term or page range for more
  var hits = 0
  for n in 1...maxPages {
    let text = pageText(n)
    guard let hit = text.range(of: needle, options: .caseInsensitive) else { continue }
    hits += 1
    if hits > maxHits { continue }
    let start = text.index(hit.lowerBound, offsetBy: -60, limitedBy: text.startIndex) ?? text.startIndex
    let end = text.index(hit.upperBound, offsetBy: 60, limitedBy: text.endIndex) ?? text.endIndex
    print("pdf p\(n): …" + text[start..<end].replacingOccurrences(of: "\n", with: " ") + "…")
  }
  if hits > maxHits { print("… \(hits - maxHits) more pages match (showing first \(maxHits))") }

case "render":
  guard args.count >= 3, let from = Int(args[2]) else { die("usage: pdftool render <pdf> <from> [to] [outDir]") }
  let outDir = args.count > 4 ? args[4] : NSTemporaryDirectory()
  try? FileManager.default.createDirectory(atPath: outDir, withIntermediateDirectories: true)
  for n in range(from, args.count > 3 ? Int(args[3]) : nil) {
    guard let image = pageImage(n), let tiff = image.tiffRepresentation, let rep = NSBitmapImageRep(data: tiff),
          let png = rep.representation(using: .png, properties: [:]) else { continue }
    let path = (outDir as NSString).appendingPathComponent("page-\(n).png")
    try? png.write(to: URL(fileURLWithPath: path))
    print(path)
  }

case "ocr":
  guard args.count >= 3, let from = Int(args[2]) else { die("usage: pdftool ocr <pdf> <from> [to]") }
  for n in range(from, args.count > 3 ? Int(args[3]) : nil) {
    print("===== pdf p\(n) (ocr) =====")
    guard let image = pageImage(n, longSide: 2400),
          let cg = image.cgImage(forProposedRect: nil, context: nil, hints: nil) else { continue }
    let request = VNRecognizeTextRequest()
    request.recognitionLevel = .accurate
    request.usesLanguageCorrection = true
    try? VNImageRequestHandler(cgImage: cg).perform([request])
    // Vision returns lines top-to-bottom; join them as plain text
    for line in request.results ?? [] {
      if let best = line.topCandidates(1).first { print(best.string) }
    }
  }

default:
  die("unknown command \(cmd)")
}
