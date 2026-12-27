package com.autohub.autohub.controller;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@RestController
@RequestMapping("/api/upload")
public class CloudinaryUploadController {

    private final String cloudName;
    private final String apiKey;
    private final String apiSecret;
    private final ObjectMapper objectMapper;

    public CloudinaryUploadController(
            @Value("${cloudinary.cloud-name:}") String cloudName,
            @Value("${cloudinary.api-key:}") String apiKey,
            @Value("${cloudinary.api-secret:}") String apiSecret,
            ObjectMapper objectMapper) {
        this.cloudName = cloudName;
        this.apiKey = apiKey;
        this.apiSecret = apiSecret;
        this.objectMapper = objectMapper;
    }

    @PostMapping(value = "/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> uploadImage(@RequestParam("file") MultipartFile file) throws Exception {
        if (cloudName.isBlank() || apiKey.isBlank() || apiSecret.isBlank()) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(Map.of("message", "Cloudinary is not configured"));
        }
        if (file.isEmpty() || file.getSize() > 5 * 1024 * 1024) {
            return ResponseEntity.badRequest().body(Map.of("message", "Image must be 5 MB or smaller"));
        }
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            return ResponseEntity.badRequest().body(Map.of("message", "Only image files are allowed"));
        }

        long timestamp = Instant.now().getEpochSecond();
        String signature = sha1("timestamp=" + timestamp + apiSecret);
        String boundary = "----autohub-" + UUID.randomUUID();
        byte[] multipart = buildMultipart(
                boundary, file.getBytes(), file.getOriginalFilename(), contentType, timestamp, signature);

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create("https://api.cloudinary.com/v1_1/" + cloudName + "/image/upload"))
                .header("Content-Type", "multipart/form-data; boundary=" + boundary)
                .POST(HttpRequest.BodyPublishers.ofByteArray(multipart))
                .build();

        HttpResponse<String> response = HttpClient.newHttpClient()
                .send(request, HttpResponse.BodyHandlers.ofString());
        JsonNode json = objectMapper.readTree(response.body());
        if (response.statusCode() < 200 || response.statusCode() >= 300) {
            String message = json.has("error") && json.path("error").has("message")
                    ? json.path("error").path("message").asText()
                    : "Cloudinary upload failed";
            return ResponseEntity.status(response.statusCode())
                    .body(Map.of("message", message));
        }

        return ResponseEntity.ok(Map.of("secureUrl", json.path("secure_url").asText()));
    }

    private byte[] buildMultipart(
            String boundary,
            byte[] fileBytes,
            String fileName,
            String contentType,
            long timestamp,
            String signature) throws Exception {
        String safeName = fileName == null ? "car-image" : fileName.replace("\"", "");
        StringBuilder fields = new StringBuilder();
        addField(fields, boundary, "api_key", apiKey);
        addField(fields, boundary, "timestamp", Long.toString(timestamp));
        addField(fields, boundary, "signature", signature);

        byte[] start = fields.toString().getBytes(StandardCharsets.UTF_8);
        byte[] header = ("--" + boundary + "\r\n"
                + "Content-Disposition: form-data; name=\"file\"; filename=\"" + safeName + "\"\r\n"
                + "Content-Type: " + contentType + "\r\n\r\n")
                .getBytes(StandardCharsets.UTF_8);
        byte[] end = ("\r\n--" + boundary + "--\r\n").getBytes(StandardCharsets.UTF_8);
        byte[] result = new byte[start.length + header.length + fileBytes.length + end.length];
        int offset = 0;
        System.arraycopy(start, 0, result, offset, start.length);
        offset += start.length;
        System.arraycopy(header, 0, result, offset, header.length);
        offset += header.length;
        System.arraycopy(fileBytes, 0, result, offset, fileBytes.length);
        offset += fileBytes.length;
        System.arraycopy(end, 0, result, offset, end.length);
        return result;
    }

    private static void addField(StringBuilder builder, String boundary, String name, String value) {
        builder.append("--").append(boundary).append("\r\n")
                .append("Content-Disposition: form-data; name=\"").append(name).append("\"")
                .append("\r\n\r\n").append(value).append("\r\n");
    }

    private static String sha1(String value) throws Exception {
        MessageDigest digest = MessageDigest.getInstance("SHA-1");
        StringBuilder hex = new StringBuilder();
        for (byte b : digest.digest(value.getBytes(StandardCharsets.UTF_8))) {
            hex.append(String.format("%02x", b));
        }
        return hex.toString();
    }
}
