package com.agro.engagement;

import com.agro.auth.AppUser;
import com.agro.auth.AuthService;
import com.agro.content.Document;
import com.agro.content.DocumentRepository;
import com.agro.content.GuideNotFoundException;
import java.time.Clock;
import java.time.LocalDateTime;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** "Was this helpful?" answers and reports that a guide is wrong. */
@Service
public class GuideFeedbackService {

    private final AuthService auth;
    private final DocumentRepository documents;
    private final GuideFeedbackRepository feedback;
    private final GuideFlagRepository flags;
    private final Clock clock;

    public GuideFeedbackService(
            AuthService auth,
            DocumentRepository documents,
            GuideFeedbackRepository feedback,
            GuideFlagRepository flags,
            Clock clock) {
        this.auth = auth;
        this.documents = documents;
        this.feedback = feedback;
        this.flags = flags;
        this.clock = clock;
    }

    /** One answer per farmer per guide. Answering again replaces the earlier answer. */
    @Transactional
    public void answer(String authorization, UUID documentId, boolean helpful) {
        AppUser user = auth.requireUser(authorization);
        Document document = requireDocument(documentId);
        feedback.findByUserIdAndDocumentId(user.getId(), documentId).ifPresentOrElse(
                existing -> existing.answer(helpful),
                () -> feedback.save(
                        new GuideFeedback(UUID.randomUUID(), user, document, helpful, LocalDateTime.now(clock))));
    }

    /** One open report per farmer per guide. Reporting again updates the reason instead of adding another. */
    @Transactional
    public void flag(String authorization, UUID documentId, String reason) {
        AppUser user = auth.requireUser(authorization);
        Document document = requireDocument(documentId);
        String text = reason.trim();
        flags.findFirstByUserIdAndDocumentIdAndStatus(user.getId(), documentId, FlagStatus.OPEN).ifPresentOrElse(
                existing -> existing.reword(text),
                () -> flags.save(new GuideFlag(UUID.randomUUID(), user, document, text, LocalDateTime.now(clock))));
    }

    private Document requireDocument(UUID documentId) {
        return documents.findById(documentId).orElseThrow(GuideNotFoundException::new);
    }
}
