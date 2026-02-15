package com.diary.controller;

import com.diary.model.DiaryEntry;
import com.diary.repository.DiaryRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import org.springframework.format.annotation.DateTimeFormat;

import javax.annotation.PostConstruct;
import java.io.IOException;
import java.nio.file.*;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/diary")
public class DiaryController {

    private final DiaryRepository repository;

    @Value("${upload.dir}")
    private String uploadDir;

    public DiaryController(DiaryRepository repository) {
        this.repository = repository;
    }

    @PostConstruct
    public void init() throws IOException {
        Files.createDirectories(Paths.get(uploadDir));
    }

    @GetMapping("/{date}")
    public ResponseEntity<DiaryEntry> getEntry(
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return repository.findByDate(date)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.noContent().build());
    }

    @PostMapping
    public ResponseEntity<DiaryEntry> saveEntry(@RequestBody DiaryEntry entry) {
        DiaryEntry existing = repository.findByDate(entry.getDate()).orElse(null);
        if (existing != null) {
            existing.setBody(entry.getBody());
            existing.setMood(entry.getMood());
            return ResponseEntity.ok(repository.save(existing));
        }
        return ResponseEntity.ok(repository.save(entry));
    }

    @PostMapping("/upload/{date}")
    public ResponseEntity<Map<String, String>> uploadImage(
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam("file") MultipartFile file) throws IOException {

        String originalName = file.getOriginalFilename();
        String ext = "";
        if (originalName != null && originalName.contains(".")) {
            ext = originalName.substring(originalName.lastIndexOf("."));
        }
        String fileName = UUID.randomUUID() + ext;
        Path filePath = Paths.get(uploadDir, fileName);
        Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

        DiaryEntry entry = repository.findByDate(date).orElse(new DiaryEntry());
        entry.setDate(date);
        entry.setImagePath("/uploads/" + fileName);
        repository.save(entry);

        Map<String, String> result = new HashMap<>();
        result.put("imagePath", entry.getImagePath());
        return ResponseEntity.ok(result);
    }

    @GetMapping("/months/{yearMonth}")
    public ResponseEntity<List<Map<String, Object>>> getMonthEntries(@PathVariable String yearMonth) {
        YearMonth ym = YearMonth.parse(yearMonth);
        LocalDate start = ym.atDay(1);
        LocalDate end = ym.plusMonths(1).atDay(1);
        List<Map<String, Object>> entries = repository.findEntriesBetween(start, end)
                .stream().map(e -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("day", e.getDate().getDayOfMonth());
                    map.put("imagePath", e.getImagePath());
                    map.put("mood", e.getMood());
                    return map;
                }).collect(Collectors.toList());
        return ResponseEntity.ok(entries);
    }
}
