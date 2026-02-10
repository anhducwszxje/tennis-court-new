package com.group5.TennisCourtManagementSystem.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

// @Controller  // Temporarily disabled to test API
public class SpaController {

    // Forward all non-API, non-static-file requests to React app
    @GetMapping(value = {"/", "/{path:^(?!api|uploads|assets).*$}/**"})
    public String forward() {
        return "forward:/index.html";
    }
}
