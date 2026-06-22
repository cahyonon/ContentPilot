# Media Metadata Strategy

This document outlines the current state and future roadmap for media metadata extraction and processing in the ContentPilot SaaS platform.

---

## 🖼️ 1. Current State: Image Metadata Extraction
For uploaded images, ContentPilot performs immediate, inline metadata extraction from memory buffers before file write completion:

### Supported Formats
- **JPEG** (`image/jpeg`)
- **PNG** (`image/png`)
- **WEBP** (`image/webp`)

### Extracted Attributes
- **Width & Height (Dimensions)**: Parsed dynamically using a custom, lightweight binary signature parser. It reads the raw file headers directly in memory without requiring external processing engines:
  - **PNG**: Inspects the `IHDR` chunk payload structure.
  - **JPEG**: Locates `SOF0`/`SOF2` marker blocks.
  - **WebP**: Evaluates `VP8`/`VP8L`/`VP8X` signature headers.
- **File Size**: Stored in `sizeBytes` mapping the exact byte size of the payload.
- **Checksum**: SHA-256 cryptographic hash calculated to prevent duplicate assets per user space.

---

## 🎥 2. Current State: Video Metadata
Currently, video files are whitelisted and stored in the database but have limited metadata extraction:

### Supported Formats
- **MP4** (`video/mp4`)
- **MOV** (`video/quicktime`)
- **WEBM** (`video/webm`)

### Captured Attributes
- **File Size**: Byte size stored in `sizeBytes`.
- **Checksum**: SHA-256 cryptographic hash.
- **Duration**: Defaults to `null` or a placeholder (15 seconds) inside the database. No binary parsing of video streams is executed inline.

---

## 🚀 3. Future Roadmap: Video Metadata and Processing (Sprint 06)
To fully resolve metadata parsing gaps without compromising API performance, the following roadmap is planned for Sprint 06:

```mermaid
flowchart TD
  Upload[User Uploads Video] --> Validate[Lightweight Magic Bytes Check]
  Validate --> Save[Save to Storage Provider]
  Save --> DB[Create Gallery Entry status=PROCESSING]
  DB --> Queue[Publish VideoJob to Queue]
  Queue --> Worker[Background Media Worker]
  Worker --> FFmpeg[Run ffprobe/FFmpeg Analysis]
  FFmpeg --> Meta[Extract Width, Height, Duration]
  Meta --> Thumb[Generate Optimized WebP Thumbnail]
  Thumb --> Update[Update DB Entry status=ACTIVE]
```

### Video Duration Extraction
Implement a wrapper around `ffprobe` (via `fluent-ffmpeg`) to pull exact length metrics:
- **MP4 / MOV**: Parse the Movie Header Atom (`mvhd`) to extract time scale and duration.
- **WEBM**: Read the EBML Segment Info block for duration parameters.

### Background Thumbnail Generation
Rather than executing resource-intensive video framing on the main API process, a background queue worker will:
1. Fetch the video file from storage.
2. Utilize FFmpeg to grab a screenshot at the 1-second mark:
   `ffmpeg -i input.mp4 -ss 00:00:01 -vframes 1 -f image2 output.jpg`
3. Save the thumbnail, and write the path to `thumbnailPath` in the database.

> [!IMPORTANT]
> **No FFmpeg binaries** are installed or executed in the API module at this stage. Hard dependencies are avoided in the primary NestJS process to keep resource footprints low and prevent deployment blockages.
