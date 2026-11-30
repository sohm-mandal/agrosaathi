package com.agro.catalog;

import com.agro.shared.language.LanguageGuard;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CatalogService {

    private final LanguageGuard languages;
    private final CropRepository crops;

    public CatalogService(LanguageGuard languages, CropRepository crops) {
        this.languages = languages;
        this.crops = crops;
    }

    @Transactional(readOnly = true)
    public List<CropResponse> listCrops(String languageCode) {
        String language = languages.requireKnown(languageCode);
        return crops.findAllInLanguage(language);
    }
}
