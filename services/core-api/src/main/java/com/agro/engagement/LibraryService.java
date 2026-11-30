package com.agro.engagement;

import com.agro.auth.AppUser;
import com.agro.auth.AuthService;
import com.agro.content.Document;
import com.agro.content.DocumentRepository;
import com.agro.content.DocumentSummaryResponse;
import com.agro.content.GuideNotFoundException;
import com.agro.shared.language.LanguageGuard;
import java.time.Clock;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** A farmer's saved guides and reading progress. */
@Service
public class LibraryService {

    private static final int RECENT_LIMIT = 5;

    private final AuthService auth;
    private final LanguageGuard languages;
    private final DocumentRepository documents;
    private final SavedDocumentRepository saved;
    private final ReadingProgressRepository progress;
    private final Clock clock;

    public LibraryService(
            AuthService auth,
            LanguageGuard languages,
            DocumentRepository documents,
            SavedDocumentRepository saved,
            ReadingProgressRepository progress,
            Clock clock) {
        this.auth = auth;
        this.languages = languages;
        this.documents = documents;
        this.saved = saved;
        this.progress = progress;
        this.clock = clock;
    }

    /** Saving a guide that is already saved changes nothing. */
    @Transactional
    public void save(String authorization, UUID documentId) {
        AppUser user = auth.requireUser(authorization);
        Document document = requireDocument(documentId);
        if (!saved.existsByUserIdAndDocumentId(user.getId(), documentId)) {
            saved.save(new SavedDocument(UUID.randomUUID(), user, document, LocalDateTime.now(clock)));
        }
    }

    /** Removing a guide that is not saved changes nothing. */
    @Transactional
    public void unsave(String authorization, UUID documentId) {
        AppUser user = auth.requireUser(authorization);
        saved.findByUserIdAndDocumentId(user.getId(), documentId).ifPresent(saved::delete);
    }

    @Transactional(readOnly = true)
    public List<DocumentSummaryResponse> listSaved(String authorization, String languageCode) {
        AppUser user = auth.requireUser(authorization);
        return saved.findSaved(user.getId(), languages.requireKnown(languageCode));
    }

    @Transactional
    public void recordProgress(String authorization, UUID documentId, int section) {
        AppUser user = auth.requireUser(authorization);
        Document document = requireDocument(documentId);
        LocalDateTime now = LocalDateTime.now(clock);
        progress.findByUserIdAndDocumentId(user.getId(), documentId).ifPresentOrElse(
                existing -> existing.moveTo(section, now),
                () -> progress.save(new ReadingProgress(UUID.randomUUID(), user, document, section, now)));
    }

    @Transactional(readOnly = true)
    public List<ContinueReadingResponse> listRecent(String authorization, String languageCode) {
        AppUser user = auth.requireUser(authorization);
        return progress.findRecent(
                user.getId(), languages.requireKnown(languageCode), PageRequest.of(0, RECENT_LIMIT));
    }

    private Document requireDocument(UUID documentId) {
        return documents.findById(documentId).orElseThrow(GuideNotFoundException::new);
    }
}
