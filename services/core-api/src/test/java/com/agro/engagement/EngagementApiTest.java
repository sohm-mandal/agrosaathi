package com.agro.engagement;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.agro.auth.OtpSender;
import com.agro.auth.TestLogin;
import com.agro.content.Document;
import com.agro.content.DocumentRepository;
import com.agro.content.PublishStatus;
import com.agro.content.Summary;
import com.agro.content.SummaryRepository;
import com.agro.content.SummarySection;
import com.agro.content.SummarySectionRepository;
import com.agro.core.AgroApplication;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.EntityManager;
import java.time.LocalDateTime;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest(classes = AgroApplication.class)
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class EngagementApiTest {

    @Autowired
    private MockMvc mvc;

    @Autowired
    private ObjectMapper json;

    @Autowired
    private DocumentRepository documents;

    @Autowired
    private SummaryRepository summaries;

    @Autowired
    private SummarySectionRepository sections;

    @Autowired
    private JdbcTemplate jdbc;

    @Autowired
    private EntityManager entityManager;

    @MockitoBean
    private OtpSender otpSender;

    private String bearer;
    private Document wheat;
    private Document paddy;

    @BeforeEach
    void seed() throws Exception {
        wheat = publishedGuide("hd-3226", "गेहूं HD-3226", "hi");
        paddy = publishedGuide("pb-1509", "धान PB-1509", "hi");
        bearer = TestLogin.bearer(mvc, otpSender, json, "9000000002");
    }

    @Test
    void guideDetailReturnsThePublishedSectionsInOrder() throws Exception {
        mvc.perform(get("/api/v1/documents/" + wheat.getId()).param("lang", "hi"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("गेहूं HD-3226"))
                .andExpect(jsonPath("$.sections", hasSize(2)))
                .andExpect(jsonPath("$.sections[0].heading").value("Heading 0"))
                .andExpect(jsonPath("$.sections[1].body").value("Body 1"));
    }

    @Test
    void guideDetailHidesUnpublishedGuidesAndOtherLanguages() throws Exception {
        Document draft = documents.save(new Document(UUID.randomUUID(), "draft-1", LocalDateTime.now()));
        summaries.save(new Summary(UUID.randomUUID(), draft, "hi", "Draft", PublishStatus.DRAFT));

        mvc.perform(get("/api/v1/documents/" + draft.getId()).param("lang", "hi"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("guide_not_found"));
        mvc.perform(get("/api/v1/documents/" + wheat.getId()).param("lang", "pa"))
                .andExpect(status().isNotFound());
        mvc.perform(get("/api/v1/documents/" + UUID.randomUUID()).param("lang", "hi"))
                .andExpect(status().isNotFound());
        mvc.perform(get("/api/v1/documents/not-a-uuid"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("invalid_request"));
    }

    @Test
    void everyEngagementEndpointRequiresALogin() throws Exception {
        UUID id = wheat.getId();
        mvc.perform(get("/api/v1/me/saved")).andExpect(status().isUnauthorized());
        mvc.perform(put("/api/v1/me/saved/" + id)).andExpect(status().isUnauthorized());
        mvc.perform(delete("/api/v1/me/saved/" + id)).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/v1/me/progress")).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/v1/documents/" + id + "/feedback")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"helpful\":true}"))
                .andExpect(status().isUnauthorized());
        mvc.perform(post("/api/v1/documents/" + id + "/flags")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reason\":\"wrong\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void savingIsIdempotentAndListsNewestFirst() throws Exception {
        mvc.perform(put("/api/v1/me/saved/" + wheat.getId()).header("Authorization", bearer))
                .andExpect(status().isNoContent());
        mvc.perform(put("/api/v1/me/saved/" + wheat.getId()).header("Authorization", bearer))
                .andExpect(status().isNoContent());
        mvc.perform(put("/api/v1/me/saved/" + paddy.getId()).header("Authorization", bearer))
                .andExpect(status().isNoContent());

        mvc.perform(get("/api/v1/me/saved").param("lang", "hi").header("Authorization", bearer))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].code").value("pb-1509"))
                .andExpect(jsonPath("$[1].code").value("hd-3226"));
    }

    @Test
    void unsavingWorksAndIsHarmlessWhenNothingWasSaved() throws Exception {
        mvc.perform(delete("/api/v1/me/saved/" + wheat.getId()).header("Authorization", bearer))
                .andExpect(status().isNoContent());
        mvc.perform(put("/api/v1/me/saved/" + wheat.getId()).header("Authorization", bearer))
                .andExpect(status().isNoContent());
        mvc.perform(delete("/api/v1/me/saved/" + wheat.getId()).header("Authorization", bearer))
                .andExpect(status().isNoContent());

        mvc.perform(get("/api/v1/me/saved").param("lang", "hi").header("Authorization", bearer))
                .andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void savedGuidesAreLeftOutOfALanguageWhereTheyAreNotPublished() throws Exception {
        mvc.perform(put("/api/v1/me/saved/" + wheat.getId()).header("Authorization", bearer))
                .andExpect(status().isNoContent());

        mvc.perform(get("/api/v1/me/saved").param("lang", "pa").header("Authorization", bearer))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void savedListsBelongToTheirOwnerOnly() throws Exception {
        mvc.perform(put("/api/v1/me/saved/" + wheat.getId()).header("Authorization", bearer))
                .andExpect(status().isNoContent());
        String other = TestLogin.bearer(mvc, otpSender, json, "9000000003");

        mvc.perform(get("/api/v1/me/saved").param("lang", "hi").header("Authorization", other))
                .andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void savingAnUnknownGuideIsNotFound() throws Exception {
        mvc.perform(put("/api/v1/me/saved/" + UUID.randomUUID()).header("Authorization", bearer))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("guide_not_found"));
    }

    @Test
    void progressIsUpdatedInPlaceAndTheMostRecentGuideComesFirst() throws Exception {
        progress(wheat.getId(), "{\"section\":1}").andExpect(status().isNoContent());
        progress(paddy.getId(), "{\"section\":0}").andExpect(status().isNoContent());
        progress(wheat.getId(), "{\"section\":3}").andExpect(status().isNoContent());

        mvc.perform(get("/api/v1/me/progress").param("lang", "hi").header("Authorization", bearer))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].code").value("hd-3226"))
                .andExpect(jsonPath("$[0].lastSection").value(3))
                .andExpect(jsonPath("$[1].code").value("pb-1509"));
    }

    @Test
    void progressRejectsBadSectionsAndUnknownGuides() throws Exception {
        for (String body : new String[] {"{\"section\":-1}", "{\"section\":1001}", "{}", "{\"section\":\"x\"}"}) {
            progress(wheat.getId(), body)
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.code").value("invalid_request"));
        }
        progress(UUID.randomUUID(), "{\"section\":0}").andExpect(status().isNotFound());
    }

    @Test
    void feedbackKeepsOneAnswerPerFarmerAndGuide() throws Exception {
        feedback(wheat.getId(), "{\"helpful\":true}").andExpect(status().isNoContent());
        feedback(wheat.getId(), "{\"helpful\":false}").andExpect(status().isNoContent());
        entityManager.flush();

        org.junit.jupiter.api.Assertions.assertEquals(
                1, jdbc.queryForObject("select count(*) from guide_feedback", Integer.class));
        org.junit.jupiter.api.Assertions.assertEquals(
                Boolean.FALSE, jdbc.queryForObject("select helpful from guide_feedback", Boolean.class));
    }

    @Test
    void feedbackNeedsAnAnswerAndAKnownGuide() throws Exception {
        feedback(wheat.getId(), "{}").andExpect(status().isBadRequest());
        feedback(UUID.randomUUID(), "{\"helpful\":true}").andExpect(status().isNotFound());
    }

    @Test
    void reportingTwiceKeepsOneOpenReportWithTheLatestTrimmedReason() throws Exception {
        flag(wheat.getId(), "{\"reason\":\"  Wrong dose  \"}").andExpect(status().isNoContent());
        flag(wheat.getId(), "{\"reason\":\"Wrong dose of urea\"}").andExpect(status().isNoContent());
        entityManager.flush();

        org.junit.jupiter.api.Assertions.assertEquals(
                1, jdbc.queryForObject("select count(*) from guide_flag", Integer.class));
        org.junit.jupiter.api.Assertions.assertEquals(
                "Wrong dose of urea", jdbc.queryForObject("select reason from guide_flag", String.class));
        org.junit.jupiter.api.Assertions.assertEquals(
                "OPEN", jdbc.queryForObject("select status from guide_flag", String.class));
    }

    @Test
    void reportsRejectBlankOrTooLongReasonsAndUnknownGuides() throws Exception {
        flag(wheat.getId(), "{\"reason\":\"   \"}").andExpect(status().isBadRequest());
        flag(wheat.getId(), "{}").andExpect(status().isBadRequest());
        flag(wheat.getId(), "{\"reason\":\"" + "a".repeat(501) + "\"}").andExpect(status().isBadRequest());
        flag(UUID.randomUUID(), "{\"reason\":\"wrong\"}").andExpect(status().isNotFound());
    }

    private Document publishedGuide(String code, String title, String language) {
        Document document = documents.save(new Document(UUID.randomUUID(), code, LocalDateTime.now()));
        Summary summary = summaries.save(new Summary(UUID.randomUUID(), document, language, title, PublishStatus.PUBLISHED));
        sections.save(new SummarySection(UUID.randomUUID(), summary, 1, "Heading 1", "Body 1"));
        sections.save(new SummarySection(UUID.randomUUID(), summary, 0, "Heading 0", "Body 0"));
        return document;
    }

    private ResultActions progress(UUID id, String body) throws Exception {
        return mvc.perform(put("/api/v1/me/progress/" + id)
                .header("Authorization", bearer)
                .contentType(MediaType.APPLICATION_JSON)
                .content(body));
    }

    private ResultActions feedback(UUID id, String body) throws Exception {
        return mvc.perform(post("/api/v1/documents/" + id + "/feedback")
                .header("Authorization", bearer)
                .contentType(MediaType.APPLICATION_JSON)
                .content(body));
    }

    private ResultActions flag(UUID id, String body) throws Exception {
        return mvc.perform(post("/api/v1/documents/" + id + "/flags")
                .header("Authorization", bearer)
                .contentType(MediaType.APPLICATION_JSON)
                .content(body));
    }
}
