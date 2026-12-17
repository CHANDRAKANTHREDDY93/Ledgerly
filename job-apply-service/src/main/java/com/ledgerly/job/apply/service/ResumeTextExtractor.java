package com.ledgerly.job.apply.service;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.extractor.XWPFWordExtractor;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Set;

@Service
public class ResumeTextExtractor {

    private static final Set<String> COMMON = Set.of(
        "the", "and", "with", "for", "using", "experience", "developed",
        "applications", "software", "java", "spring", "backend", "frontend",
        "engineer", "work", "team", "data", "services", "design", "testing");

    public String extract(MultipartFile file) throws IOException {
        String name = file.getOriginalFilename() == null
            ? "" : file.getOriginalFilename().toLowerCase();
        byte[] bytes = file.getBytes();
        if (name.endsWith(".pdf")) return extractPdf(bytes);
        if (name.endsWith(".docx")) return extractDocx(bytes);
        return new String(bytes);
    }

    private String extractPdf(byte[] bytes) throws IOException {
        try (PDDocument doc = Loader.loadPDF(bytes)) {
            PDFTextStripper plain = new PDFTextStripper();
            plain.setSortByPosition(false);
            String a = plain.getText(doc);

            PDFTextStripper sorted = new PDFTextStripper();
            sorted.setSortByPosition(true);
            String b = sorted.getText(doc);

            return readability(a) >= readability(b) ? a : b;
        }
    }

    private String extractDocx(byte[] bytes) throws IOException {
        try (XWPFDocument doc = new XWPFDocument(new ByteArrayInputStream(bytes));
             XWPFWordExtractor extractor = new XWPFWordExtractor(doc)) {
            return extractor.getText();
        }
    }

    private int readability(String text) {
        if (text == null || text.isBlank()) return 0;
        int score = 0;
        for (String tok : text.split("\\s+")) {
            if (tok.matches("[A-Za-z][a-z]+[.,;:)]?")) score += 1;
            if (COMMON.contains(tok.replaceAll("[^A-Za-z]", "").toLowerCase()))
                score += 3;
        }
        return score;
    }
}