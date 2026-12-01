package org.snapspace.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class FrontendController {

    @GetMapping({"/login", "/register", "/create"})
    public String frontend() {
        return "forward:/index.html";
    }
}
