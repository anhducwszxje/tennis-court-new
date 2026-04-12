package com.group5.TennisCourtManagementSystem.controller;

import com.group5.TennisCourtManagementSystem.DTO.request.ChatRequest;
import com.group5.TennisCourtManagementSystem.DTO.response.ApiResponse;
import com.group5.TennisCourtManagementSystem.DTO.response.ChatResponse;
import com.group5.TennisCourtManagementSystem.service.ChatbotService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;

import java.util.List;

@RestController
@RequestMapping("/api/chatbot")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class ChatbotController {

    private final ChatbotService chatbotService;

    @PostMapping("/chat")
    public ResponseEntity<ApiResponse<ChatResponse>> chat(@Valid @RequestBody ChatRequest request,
                                                          @AuthenticationPrincipal Jwt jwt) {
        // Never trust userId from request body; bind to authenticated principal when available.
        request.setUserId(extractUserIdOrNull(jwt));
        ChatResponse response = chatbotService.sendMessage(request);

        return ResponseEntity.ok(ApiResponse.<ChatResponse>builder()
                .code(1000)
                .message("Chat success")
                .result(response)
                .build());
    }

    @GetMapping("/history")
    public ResponseEntity<ApiResponse<List<ChatResponse>>> getHistory(@AuthenticationPrincipal Jwt jwt) {
        Long userId = requireAuthenticatedUserId(jwt);
        List<ChatResponse> history = chatbotService.getChatHistory(userId);

        return ResponseEntity.ok(ApiResponse.<List<ChatResponse>>builder()
                .code(1000)
                .message("Get chat history success")
                .result(history)
                .build());
    }

    @DeleteMapping("/history")
    public ResponseEntity<ApiResponse<Void>> clearHistory(@AuthenticationPrincipal Jwt jwt) {
        Long userId = requireAuthenticatedUserId(jwt);
        chatbotService.clearHistory(userId);

        return ResponseEntity.ok(ApiResponse.<Void>builder()
                .code(1000)
                .message("Chat history cleared")
                .build());
    }

    private Long requireAuthenticatedUserId(Jwt jwt) {
        Long userId = extractUserIdOrNull(jwt);
        if (userId == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Unauthorized");
        }
        return userId;
    }

    private Long extractUserIdOrNull(Jwt jwt) {
        if (jwt == null) {
            return null;
        }
        Object claim = jwt.getClaims().get("userId");
        if (claim instanceof Number number) {
            return number.longValue();
        }
        return null;
    }
}
