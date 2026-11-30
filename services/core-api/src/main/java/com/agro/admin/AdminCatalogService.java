package com.agro.admin;

import com.agro.catalog.Crop;
import com.agro.catalog.CropName;
import com.agro.catalog.CropNameRepository;
import com.agro.catalog.CropRepository;
import com.agro.shared.api.InvalidRequestException;
import com.agro.shared.language.SupportedLanguage;
import com.agro.shared.language.SupportedLanguageRepository;
import jakarta.persistence.EntityManager;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminCatalogService {

    private final CropRepository crops;
    private final CropNameRepository names;
    private final SupportedLanguageRepository languages;
    private final EntityManager entities;

    public AdminCatalogService(
            CropRepository crops,
            CropNameRepository names,
            SupportedLanguageRepository languages,
            EntityManager entities) {
        this.crops = crops;
        this.names = names;
        this.languages = languages;
        this.entities = entities;
    }

    @Transactional(readOnly = true)
    public List<AdminResponses.CropItem> crops() {
        return crops.findAllByOrderByCodeAsc().stream().map(this::toCrop).toList();
    }

    @Transactional
    public UUID createCrop(String rawCode, Map<String, String> rawNames) {
        String code = TextRules.code(rawCode);
        if (crops.existsByCode(code)) {
            throw new DuplicateCodeException();
        }
        Crop crop = crops.save(new Crop(UUID.randomUUID(), code));
        writeNames(crop, rawNames);
        return crop.getId();
    }

    @Transactional
    public void updateCrop(UUID id, boolean active, Map<String, String> rawNames) {
        Crop crop = crops.findById(id).orElseThrow(() -> new NotFoundException("Crop not found"));
        crop.setActive(active);
        names.deleteByCropId(id);
        entities.flush();
        writeNames(crop, rawNames);
    }

    @Transactional(readOnly = true)
    public List<AdminResponses.LanguageItem> languages() {
        return languages.findAllByOrderByCodeAsc().stream().map(this::toLanguage).toList();
    }

    @Transactional
    public void createLanguage(String rawCode, String rawName, String rawSpeech) {
        String code = languageCode(rawCode);
        if (languages.existsById(code)) {
            throw new DuplicateCodeException();
        }
        languages.save(new SupportedLanguage(code, TextRules.required(rawName, 64, "Language name"), speech(rawSpeech)));
    }

    @Transactional
    public void updateLanguage(String rawCode, String rawName, String rawSpeech, boolean enabled) {
        String code = languageCode(rawCode);
        if ("en".equals(code) && !enabled) {
            throw new InvalidRequestException("English stays on, because it is the fallback language");
        }
        SupportedLanguage language = languages.findById(code).orElseThrow(() -> new NotFoundException("Language not found"));
        language.update(TextRules.required(rawName, 64, "Language name"), speech(rawSpeech), enabled);
    }

    private void writeNames(Crop crop, Map<String, String> rawNames) {
        if (rawNames == null || rawNames.isEmpty()) {
            throw new InvalidRequestException("Add an English name");
        }
        boolean english = false;
        for (Map.Entry<String, String> entry : rawNames.entrySet()) {
            String code = languageCode(entry.getKey());
            if (!languages.existsById(code)) {
                throw new InvalidRequestException("Unknown language");
            }
            String name = TextRules.required(entry.getValue(), 128, "Crop name");
            names.save(new CropName(UUID.randomUUID(), crop, code, name));
            english = english || "en".equals(code);
        }
        if (!english) {
            throw new InvalidRequestException("Add an English name");
        }
    }

    private AdminResponses.CropItem toCrop(Crop crop) {
        Map<String, String> translated = new LinkedHashMap<>();
        for (CropName name : names.findByCropId(crop.getId())) {
            translated.put(name.getLanguageCode(), name.getName());
        }
        return new AdminResponses.CropItem(crop.getId(), crop.getCode(), crop.isActive(), translated);
    }

    private AdminResponses.LanguageItem toLanguage(SupportedLanguage language) {
        return new AdminResponses.LanguageItem(
                language.getCode(), language.getNativeName(), language.getSpeechLocale(), language.isEnabled());
    }

    private static String languageCode(String raw) {
        String code = raw == null ? "" : raw.trim().toLowerCase(Locale.ROOT);
        if (!code.matches("[a-z]{2,8}")) {
            throw new InvalidRequestException("A language code is 2 to 8 letters");
        }
        return code;
    }

    private static String speech(String raw) {
        String value = TextRules.required(raw, 16, "Speech voice");
        if (!value.matches("[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})?")) {
            throw new InvalidRequestException("Speech voice looks like hi-IN");
        }
        return value;
    }
}
