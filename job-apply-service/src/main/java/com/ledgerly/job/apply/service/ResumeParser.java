package com.ledgerly.job.apply.service;

import java.util.List;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.regex.Pattern;
import com.ledgerly.job.apply.dto.ParsedResume;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import java.util.regex.Matcher;

@Service
@RequiredArgsConstructor
public class ResumeParser {
    private static final Pattern EMAIL =
        Pattern.compile("[\\w.+-]+@[\\w-]+\\.[\\w.]+");
    private static final Pattern PHONE =
        Pattern.compile("(\\+?1[\\s.-]?)?\\(?\\d{3}\\)?[\\s.-]\\d{3}[\\s.-]\\d{4}");
    private static final Pattern LINKEDIN =
        Pattern.compile("(https?://)?(www\\.)?linkedin\\.com/in/[\\w-]+");
    private static final Pattern CITY_STATE_ZIP =
        Pattern.compile("([A-Z][a-zA-Z .]+),\\s*([A-Z]{2})\\s+(\\d{5})");

    // Extend freely — matched case-insensitively, whole word.
    private static final List<String> SKILL_DICTIONARY = List.of(
        "Java", "Spring Boot", "React", "Angular", "TypeScript", "JavaScript",
        "Node.js", "PostgreSQL", "MySQL", "MongoDB", "Redis", "Kafka",
        "AWS", "Docker", "Kubernetes", "GraphQL", "REST", "Python", "SQL");

    public ParsedResume parse(String text) {
        List<String> lines = text.lines().map(String::strip)
                                 .filter(l -> !l.isBlank()).toList();
        String name = lines.stream().findFirst()
            .filter(l -> !l.contains("@") && l.split("\\s+").length <= 4)
            .orElse(null);
        Matcher city = CITY_STATE_ZIP.matcher(text);
        boolean hasCity = city.find();
        return new ParsedResume(
            name,
            findEmail(text), findPhone(text),
            hasCity ? city.group(1) : null,
            hasCity ? city.group(2) : null,
            hasCity ? city.group(3) : null,
            first(LINKEDIN, text),
            SKILL_DICTIONARY.stream()
                .filter(s -> Pattern.compile("(?i)\\b" + Pattern.quote(s) + "\\b")
                                    .matcher(text).find())
                .toList(),
            section(lines, "experience", "education", "skills"),
            section(lines, "education", "experience", "skills"));
    }

    private String first(Pattern p, String text) {
        Matcher m = p.matcher(text);
        return m.find() ? m.group() : null;
    }

    private String findEmail(String text) {
        Matcher m = Pattern.compile("[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}")
            .matcher(text);
        return m.find() ? m.group().toLowerCase() : null;
    }

    private String findPhone(String text) {
        Matcher m = Pattern.compile(
            "\\+\\d{1,3}[\\s.-]?(\\(\\d+\\)[\\s.-]?)?[\\d\\s.-]{6,14}\\d" +
            "|(\\(\\d{3}\\)|\\d{3})[\\s.-]\\d{3}[\\s.-]\\d{4}")
            .matcher(text);
        while (m.find()) {
            String digits = m.group().replaceAll("\\D", "");
            if (digits.length() >= 10 && digits.length() <= 15)
                return m.group().trim();
        }
        return null;
    }

    // Lines between a heading and the next known heading.
    private List<String> section(List<String> lines, String start, String... ends) {
        List<String> out = new ArrayList<>();
        boolean in = false;
        for (String line : lines) {
            String l = line.toLowerCase();
            if (l.contains(start)) { in = true; continue; }
            if (in && Arrays.stream(ends).anyMatch(l::contains)) break;
            if (in) out.add(line);
        }
        return out;
    }
}