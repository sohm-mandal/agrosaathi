package com.agro.content;

import com.agro.shared.language.LanguageGuard;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DocumentService {

    private final LanguageGuard languages;
    private final SummaryRepository summaries;

    public DocumentService(LanguageGuard languages, SummaryRepository summaries) {
        this.languages = languages;
        this.summaries = summaries;
    }

    @Transactional(readOnly = true)
    public List<DocumentSummaryResponse> listPublished(String languageCode) {
        String language = languages.requireKnown(languageCode);
        return summaries.findPublished(language);
    }
}
