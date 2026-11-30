package com.agro.question;

import com.agro.admin.TextRules;
import com.agro.auth.AppUser;
import com.agro.auth.AuthService;
import com.agro.shared.language.LanguageGuard;
import java.time.Clock;
import java.time.LocalDateTime;
import java.util.Locale;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class QuestionService {

    private final FarmerQuestionRepository questions;
    private final AuthService auth;
    private final LanguageGuard languages;
    private final Clock clock;

    public QuestionService(FarmerQuestionRepository questions, AuthService auth, LanguageGuard languages, Clock clock) {
        this.questions = questions;
        this.auth = auth;
        this.languages = languages;
        this.clock = clock;
    }

    @Transactional
    public void ask(String authorization, String text, String languageCode) {
        AppUser user = auth.requireUser(authorization);
        String language = languages.requireKnown(languageCode);
        String original = TextRules.required(text, 500, "Question");
        String normalized = original.toLowerCase(Locale.ROOT).replaceAll("\\s+", " ");
        questions.save(new FarmerQuestion(UUID.randomUUID(), user, language, original, normalized, LocalDateTime.now(clock)));
    }
}
