package com.group5.TennisCourtManagementSystem.service.impl;

import com.group5.TennisCourtManagementSystem.ai.marketing.MarketingCampaignContextSnapshot;
import com.group5.TennisCourtManagementSystem.ai.marketing.MarketingCampaignMessage;
import com.group5.TennisCourtManagementSystem.ai.marketing.MarketingCampaignSession;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDFont;
import org.apache.pdfbox.pdmodel.font.PDType0Font;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.springframework.stereotype.Component;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Component
@Slf4j
public class MarketingCampaignPdfService {

    private static final float PAGE_MARGIN = 48f;
    private static final float MIN_CONTENT_Y = 96f;
    private static final float LINE_HEIGHT = 14f;

    public byte[] generate(MarketingCampaignSession session, MarketingCampaignContextSnapshot snapshot) {
        try (PDDocument document = new PDDocument(); ByteArrayOutputStream outputStream = new ByteArrayOutputStream()) {
            PDFont regularFont = loadFont(document, false);
            PDFont boldFont = loadFont(document, true);
            PdfWriter writer = new PdfWriter(document, regularFont, boldFont);
            writer.startPage(session);
            writer.drawSection(session, "Tổng quan dữ liệu", buildOverviewLines(snapshot));
            writer.drawSection(session, "Khuyến mãi đang áp dụng", safeLines(snapshot.activePromotions()));
            writer.drawSection(session, "Đánh giá nổi bật", safeLines(snapshot.recentReviews()));
            writer.drawSection(session, "Booking gần đây", safeLines(snapshot.recentBookings()));
            writer.drawSection(session, "Sân đang hoạt động", safeLines(snapshot.activeCourts()));
            writer.drawSection(session, "Nội dung chat", extractTranscript(session.getMessages()));
            writer.close();
            document.save(outputStream);
            return outputStream.toByteArray();
        } catch (Exception ex) {
            log.error("Failed to generate marketing PDF", ex);
            throw new IllegalStateException("Không thể tạo PDF chiến dịch marketing");
        }
    }

    private class PdfWriter {
        private final PDDocument document;
        private final PDFont regularFont;
        private final PDFont boldFont;
        private PDPage page;
        private PDPageContentStream contentStream;
        private float y;

        private PdfWriter(PDDocument document, PDFont regularFont, PDFont boldFont) {
            this.document = document;
            this.regularFont = regularFont;
            this.boldFont = boldFont;
        }

        private void startPage(MarketingCampaignSession session) throws IOException {
            closeCurrentStream();
            page = new PDPage(PDRectangle.A4);
            document.addPage(page);
            contentStream = new PDPageContentStream(document, page);
            y = page.getMediaBox().getHeight() - PAGE_MARGIN;
            drawHeader(session);
        }

        private void drawHeader(MarketingCampaignSession session) throws IOException {
            float width = page.getMediaBox().getWidth();
            contentStream.setNonStrokingColor(new Color(12, 12, 12));
            contentStream.addRect(0, y - 72, width, 72);
            contentStream.fill();

            contentStream.beginText();
            contentStream.setNonStrokingColor(new Color(201, 243, 29));
            contentStream.setFont(boldFont, 22);
            contentStream.newLineAtOffset(PAGE_MARGIN, y - 30);
            showTextSafe(contentStream, "Báo cáo chiến dịch marketing", boldFont);
            contentStream.endText();

            contentStream.beginText();
            contentStream.setNonStrokingColor(Color.WHITE);
            contentStream.setFont(regularFont, 11);
            contentStream.newLineAtOffset(PAGE_MARGIN, y - 50);
            showTextSafe(contentStream, "Phiên: " + nullSafe(session.getTitle()) + " | Trạng thái: " + session.getStatus(), regularFont);
            contentStream.endText();

            contentStream.beginText();
            contentStream.setNonStrokingColor(Color.WHITE);
            contentStream.setFont(regularFont, 10);
            contentStream.newLineAtOffset(PAGE_MARGIN, y - 66);
            showTextSafe(contentStream, "Tạo lúc: " + session.getCreatedAt().format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm")), regularFont);
            contentStream.endText();

            y -= 100;
        }

        private void drawSection(MarketingCampaignSession session, String title, List<String> lines) throws IOException {
            List<String> effectiveLines = safeLines(lines);
            float sectionHeight = estimateSectionHeight(title, effectiveLines);
            if (y < sectionHeight + MIN_CONTENT_Y) {
                startPage(session);
            }

            drawSectionHeader(title);
            for (String line : effectiveLines) {
                for (String paragraph : splitParagraphs(line)) {
                    List<String> wrappedLines = wrapText(paragraph, regularFont, 10, page.getMediaBox().getWidth() - (PAGE_MARGIN * 2) - 24);
                    for (String wrappedLine : wrappedLines) {
                        if (y < MIN_CONTENT_Y) {
                            startPage(session);
                            drawSectionHeader(title + " (tiếp)");
                        }
                        drawLine(wrappedLine, PAGE_MARGIN + 12, y, regularFont, 10, new Color(40, 40, 40));
                        y -= LINE_HEIGHT;
                    }
                    y -= 2;
                }
                y -= 4;
            }
            y -= 10;
        }

        private void drawSectionHeader(String title) throws IOException {
            float left = PAGE_MARGIN;
            float right = page.getMediaBox().getWidth() - PAGE_MARGIN;
            float availableWidth = right - left;

            contentStream.setNonStrokingColor(new Color(236, 244, 225));
            contentStream.addRect(left, y - 16, availableWidth, 22);
            contentStream.fill();

            contentStream.beginText();
            contentStream.setNonStrokingColor(new Color(26, 57, 13));
            contentStream.setFont(boldFont, 12);
            contentStream.newLineAtOffset(left + 10, y - 10);
            showTextSafe(contentStream, title, boldFont);
            contentStream.endText();

            y -= 34;
        }

        private void drawLine(String text, float x, float baselineY, PDFont font, int fontSize, Color color) throws IOException {
            contentStream.beginText();
            contentStream.setNonStrokingColor(color);
            contentStream.setFont(font, fontSize);
            contentStream.newLineAtOffset(x, baselineY);
            showTextSafe(contentStream, text, font);
            contentStream.endText();
        }

        private float estimateSectionHeight(String title, List<String> lines) throws IOException {
            float estimated = 34;
            for (String line : safeLines(lines)) {
                estimated += (wrapText(line, regularFont, 10, page.getMediaBox().getWidth() - (PAGE_MARGIN * 2) - 24).size() * LINE_HEIGHT) + 4;
            }
            return estimated;
        }

        private void closeCurrentStream() throws IOException {
            if (contentStream != null) {
                contentStream.close();
                contentStream = null;
            }
        }

        private void close() throws IOException {
            closeCurrentStream();
        }
    }

    private List<String> wrapText(String text, PDFont font, int fontSize, float width) throws IOException {
        List<String> result = new ArrayList<>();
        if (text == null || text.isBlank()) {
            result.add("-");
            return result;
        }

        String[] words = text.split("\\s+");
        StringBuilder currentLine = new StringBuilder();

        for (String word : words) {
            String trial = currentLine.isEmpty() ? word : currentLine + " " + word;
            float trialWidth = measureTextWidth(trial, font, fontSize);
            if (trialWidth > width && !currentLine.isEmpty()) {
                result.add(currentLine.toString());
                currentLine = new StringBuilder(word);
            } else {
                if (!currentLine.isEmpty()) {
                    currentLine.append(' ');
                }
                currentLine.append(word);
            }
        }

        if (!currentLine.isEmpty()) {
            result.add(currentLine.toString());
        }

        return result;
    }

    private List<String> extractTranscript(List<MarketingCampaignMessage> messages) {
        if (messages == null || messages.isEmpty()) {
            return List.of("Chưa có nội dung chat.");
        }
        return messages.stream()
                .flatMap(message -> formatMessageForPdf(message).stream())
                .toList();
    }

    private List<String> formatMessageForPdf(MarketingCampaignMessage message) {
        List<String> lines = new ArrayList<>();
        String roleLabel = "USER".equalsIgnoreCase(message.getRole()) ? "Người dùng" : "AI";
        lines.add(roleLabel + ":");

        String content = message.getContent() == null ? "" : message.getContent();
        content = content.replace("\r\n", "\n").replace("\r", "\n");
        content = content.replace("**", "\n");
        content = content.replaceAll("\\s+-\\s+", "\n- ");
        content = content.replaceAll("\\n{2,}", "\n");

        for (String paragraph : content.split("\\n")) {
            String cleaned = paragraph == null ? "" : paragraph.trim();
            if (!cleaned.isEmpty()) {
                lines.add(cleaned);
            }
        }

        lines.add(" ");
        return lines;
    }

    private List<String> splitParagraphs(String text) {
        if (text == null) {
            return List.of("-");
        }
        List<String> paragraphs = new ArrayList<>();
        for (String part : text.replace("\r\n", "\n").replace("\r", "\n").split("\n")) {
            if (part != null && !part.isBlank()) {
                paragraphs.add(part.trim());
            }
        }
        if (paragraphs.isEmpty()) {
            return List.of("-");
        }
        return paragraphs;
    }

    private String nullSafe(String value) {
        return value == null || value.isBlank() ? "-" : value;
    }

    private List<String> buildOverviewLines(MarketingCampaignContextSnapshot snapshot) {
        List<String> lines = new ArrayList<>();
        lines.add("Tổng quan: " + nullSafe(snapshot.overview()));
        lines.add("Sân nổi bật: " + nullSafe(snapshot.topCourt()));
        lines.add("Ưu đãi gợi ý: " + nullSafe(snapshot.bestPromotion()));
        return lines;
    }

    private List<String> safeLines(List<String> lines) {
        if (lines == null || lines.isEmpty()) {
            return List.of("-");
        }
        return lines;
    }

    private float measureTextWidth(String text, PDFont font, int fontSize) throws IOException {
        try {
            return font.getStringWidth(text) / 1000 * fontSize;
        } catch (IOException | IllegalArgumentException ex) {
            // If a glyph is not measurable, fall back to a coarse estimate instead of corrupting text.
            return (text == null ? 0 : text.length()) * fontSize * 0.5f;
        }
    }

    private PDFont loadFont(PDDocument document, boolean bold) {
        List<String> candidates = bold
                ? List.of(
                "C:/Windows/Fonts/segoeuib.ttf",
                "C:/Windows/Fonts/calibrib.ttf",
                "C:/Windows/Fonts/tahomabd.ttf",
                "C:/Windows/Fonts/arialbd.ttf",
                "/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf",
                "/usr/share/fonts/ttf-dejavu/DejaVuSans-Bold.ttf",
                "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
                "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf",
                "/usr/share/fonts/truetype/liberation2/LiberationSans-Bold.ttf",
                "C:/Windows/Fonts/arialuni.ttf",
                "C:/Windows/Fonts/msyhbd.ttc",
                "C:/Windows/Fonts/simsunb.ttf")
                : List.of(
                "C:/Windows/Fonts/arial.ttf",
                "C:/Windows/Fonts/segoeui.ttf",
                "C:/Windows/Fonts/calibri.ttf",
                "C:/Windows/Fonts/tahoma.ttf",
                "/usr/share/fonts/dejavu/DejaVuSans.ttf",
                "/usr/share/fonts/ttf-dejavu/DejaVuSans.ttf",
                "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
                "/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf",
                "/usr/share/fonts/truetype/liberation2/LiberationSans-Regular.ttf",
                "C:/Windows/Fonts/arialuni.ttf",
                "C:/Windows/Fonts/msyh.ttc",
                "C:/Windows/Fonts/simsun.ttc");

        for (String candidate : candidates) {
            File file = new File(candidate);
            if (file.exists()) {
                try (FileInputStream inputStream = new FileInputStream(file)) {
                    log.info("Loaded PDF font: {}", candidate);
                    return PDType0Font.load(document, inputStream);
                } catch (IOException ex) {
                    log.warn("Failed to load font {}", candidate, ex);
                }
            }
        }

        log.warn("Falling back to Helvetica PDF font; Vietnamese text may render incorrectly");
        return bold ? PDType1Font.HELVETICA_BOLD : PDType1Font.HELVETICA;
    }

    private void showTextSafe(PDPageContentStream contentStream, String text, PDFont font) throws IOException {
        String safeText = (text == null || text.isBlank()) ? "-" : text;
        try {
            contentStream.showText(safeText);
        } catch (IOException | IllegalArgumentException ex) {
            contentStream.showText(sanitizeForFont(safeText, font));
        }
    }

    private String sanitizeForFont(String text, PDFont font) {
        if (text == null || text.isBlank()) {
            return "-";
        }

        StringBuilder sanitized = new StringBuilder(text.length());
        for (int i = 0; i < text.length(); ) {
            int codePoint = text.codePointAt(i);
            String glyph = new String(Character.toChars(codePoint));
            if (canRender(font, glyph)) {
                sanitized.append(glyph);
            } else {
                sanitized.append('?');
            }
            i += Character.charCount(codePoint);
        }
        return sanitized.toString();
    }

    private boolean canRender(PDFont font, String glyph) {
        try {
            font.getStringWidth(glyph);
            return true;
        } catch (IOException | IllegalArgumentException ex) {
            return false;
        }
    }
}
