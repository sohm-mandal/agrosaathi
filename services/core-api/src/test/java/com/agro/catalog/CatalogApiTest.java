package com.agro.catalog;

import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.agro.content.Document;
import com.agro.core.AgroApplication;
import com.agro.content.DocumentRepository;
import com.agro.content.PublishStatus;
import com.agro.content.Summary;
import com.agro.content.SummaryRepository;
import java.time.LocalDateTime;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest(classes = AgroApplication.class)
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class CatalogApiTest {

    @Autowired
    private MockMvc mvc;

    @Autowired
    private DocumentRepository documents;

    @Autowired
    private SummaryRepository summaries;

    @Test
    void listsCropsInHindiAndFallsBackToEnglish() throws Exception {
        mvc.perform(get("/api/v1/catalog/crops").param("lang", "hi"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.code == 'wheat')].name", hasItem("गेहूं")))
                .andExpect(jsonPath("$[?(@.code == 'millet')].name", hasItem("Pearl millet")));
    }

    @Test
    void defaultsToHindiWhenLanguageIsOmitted() throws Exception {
        mvc.perform(get("/api/v1/catalog/crops"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.code == 'paddy')].name", hasItem("धान")));
    }

    @Test
    void rejectsAnUnknownLanguage() throws Exception {
        mvc.perform(get("/api/v1/catalog/crops").param("lang", "xx"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("unknown_language"));
    }

    @Test
    void listsOnlyPublishedSummariesInTheRequestedLanguage() throws Exception {
        Document document = documents.save(new Document(
                UUID.fromString("33333333-3333-4333-8333-333333333301"),
                "hd-3226",
                LocalDateTime.parse("2026-10-12T00:00:00")));
        summaries.save(new Summary(
                UUID.fromString("33333333-3333-4333-8333-333333333302"),
                document,
                "hi",
                "गेहूं HD-3226",
                PublishStatus.PUBLISHED));
        summaries.save(new Summary(
                UUID.fromString("33333333-3333-4333-8333-333333333303"),
                document,
                "pa",
                "ਕਣਕ HD-3226",
                PublishStatus.DRAFT));

        mvc.perform(get("/api/v1/documents").param("lang", "hi"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.code == 'hd-3226')].title").value("गेहूं HD-3226"))
                .andExpect(jsonPath("$[?(@.code == 'how-to-use')].topic").value("general"))
                .andExpect(jsonPath("$[?(@.code == 'check-seed-bag')].topic").value("seeds"))
                .andExpect(jsonPath("$[?(@.code == 'cotton-seed')].cropIds[0]")
                        .value("11111111-1111-4111-8111-111111111101"));

        mvc.perform(get("/api/v1/documents").param("lang", "pa"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.code == 'hd-3226')]", hasSize(0)))
                .andExpect(jsonPath("$[?(@.code == 'how-to-use')].title").value("ਖੇਤੀ ਸਾਥੀ ਦੀ ਵਰਤੋਂ"));
    }
}
