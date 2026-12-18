package com.ledgerly.job.apply.service;

import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.util.Map;

@Component
public class PromptLoader {
    public String load(String name, Map<String,String> vars) {
        try {
            String text = new ClassPathResource("prompts/" + name + ".md")
                .getContentAsString(StandardCharsets.UTF_8);
            for (var e : vars.entrySet()) {
                text = text.replace("{{" + e.getKey() + "}}", e.getValue());
            }
            return text;
        } catch (Exception ex) {
            throw new IllegalStateException("Prompt not found: " + name, ex);
        }
    }
}
