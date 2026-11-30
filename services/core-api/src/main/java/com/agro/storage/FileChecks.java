package com.agro.storage;

public final class FileChecks {

    private FileChecks() {
    }

    public static void pdf(byte[] data, long maxBytes) {
        if (data.length > maxBytes) {
            throw new FileTooLargeException("A source PDF must be 15 MB or smaller");
        }
        if (data.length < 5 || data[0] != '%' || data[1] != 'P' || data[2] != 'D' || data[3] != 'F' || data[4] != '-') {
            throw new InvalidFileException("The source file must be a PDF");
        }
    }

    public static void mp4(byte[] data, long maxBytes) {
        if (data.length > maxBytes) {
            throw new FileTooLargeException("A video must be 200 MB or smaller");
        }
        int window = Math.min(data.length, 32);
        String header = new String(data, 0, window, java.nio.charset.StandardCharsets.ISO_8859_1);
        if (!header.contains("ftyp")) {
            throw new InvalidFileException("The video file must be an MP4");
        }
    }
}
