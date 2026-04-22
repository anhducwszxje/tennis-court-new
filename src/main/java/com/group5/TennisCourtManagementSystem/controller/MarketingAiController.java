package com.group5.TennisCourtManagementSystem.controller;

import com.group5.TennisCourtManagementSystem.DTO.request.MarketingCampaignChatRequest;
import com.group5.TennisCourtManagementSystem.DTO.response.ApiResponse;
import com.group5.TennisCourtManagementSystem.DTO.response.MarketingCampaignChatResponse;
import com.group5.TennisCourtManagementSystem.DTO.response.MarketingCampaignSessionResponse;
import com.group5.TennisCourtManagementSystem.exception.AppException;
import com.group5.TennisCourtManagementSystem.exception.ErrorCode;
import com.group5.TennisCourtManagementSystem.service.MarketingCampaignService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/marketing-ai")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
public class MarketingAiController {

    private final MarketingCampaignService marketingCampaignService;

    @PostMapping("/sessions")
    public ResponseEntity<ApiResponse<MarketingCampaignSessionResponse>> createSession(@AuthenticationPrincipal Jwt jwt) {
        Long userId = requireUserId(jwt);
        return ResponseEntity.ok(ApiResponse.<MarketingCampaignSessionResponse>builder()
                .code(1000)
                .message("Marketing session created successfully")
                .result(marketingCampaignService.createSession(userId))
                .build());
    }

    @GetMapping("/sessions")
    public ResponseEntity<ApiResponse<List<MarketingCampaignSessionResponse>>> getSessions(@AuthenticationPrincipal Jwt jwt) {
        Long userId = requireUserId(jwt);
        return ResponseEntity.ok(ApiResponse.<List<MarketingCampaignSessionResponse>>builder()
                .code(1000)
                .message("Marketing sessions loaded successfully")
                .result(marketingCampaignService.getSessions(userId))
                .build());
    }

    @GetMapping("/sessions/{sessionId}")
    public ResponseEntity<ApiResponse<MarketingCampaignSessionResponse>> getSession(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable String sessionId) {
        Long userId = requireUserId(jwt);
        return ResponseEntity.ok(ApiResponse.<MarketingCampaignSessionResponse>builder()
                .code(1000)
                .message("Marketing session loaded successfully")
                .result(marketingCampaignService.getSession(userId, sessionId))
                .build());
    }

    @PostMapping("/sessions/{sessionId}/chat")
    public ResponseEntity<ApiResponse<MarketingCampaignChatResponse>> sendMessage(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable String sessionId,
            @RequestBody @Valid MarketingCampaignChatRequest request) {
        Long userId = requireUserId(jwt);
        MarketingCampaignChatResponse result = marketingCampaignService.sendMessage(userId, sessionId, request.getMessage());
        return ResponseEntity.ok(ApiResponse.<MarketingCampaignChatResponse>builder()
                .code(1000)
                .message("Marketing chat success")
                .result(result)
                .build());
    }

    @PostMapping("/sessions/{sessionId}/finalize")
    public ResponseEntity<ApiResponse<MarketingCampaignSessionResponse>> finalizeSession(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable String sessionId) {
        Long userId = requireUserId(jwt);
        return ResponseEntity.ok(ApiResponse.<MarketingCampaignSessionResponse>builder()
                .code(1000)
                .message("Marketing session finalized successfully")
                .result(marketingCampaignService.finalizeSession(userId, sessionId))
                .build());
    }

    @GetMapping(value = "/sessions/{sessionId}/export-pdf", produces = MediaType.APPLICATION_PDF_VALUE)
    public ResponseEntity<byte[]> exportPdf(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable String sessionId) {
        Long userId = requireUserId(jwt);
        byte[] pdfBytes = marketingCampaignService.exportPdf(userId, sessionId);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=marketing-campaign-" + sessionId + ".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdfBytes);
    }

    private Long requireUserId(Jwt jwt) {
        if (jwt == null || jwt.getClaims().get("userId") == null) {
            throw new AppException(ErrorCode.UNAUTHENTICATED);
        }
        Object claim = jwt.getClaims().get("userId");
        if (claim instanceof Number number) {
            return number.longValue();
        }
        throw new AppException(ErrorCode.UNAUTHENTICATED);
    }
}