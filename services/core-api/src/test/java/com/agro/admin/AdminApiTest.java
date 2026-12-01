package com.agro.admin;

import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.agro.auth.AppUserRepository;
import com.agro.auth.OtpSender;
import com.agro.catalog.CropRepository;
import com.agro.core.AgroApplication;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest(classes = AgroApplication.class)
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class AdminApiTest {

    private static final String PHONE = "9000000001";
    private static final String E164 = "+919000000001";

    @Autowired
    private MockMvc mvc;

    @Autowired
    private ObjectMapper json;

    @Autowired
    private AppUserRepository users;

    @Autowired
    private AdminUserRepository admins;

    @Autowired
    private CropRepository crops;

    @MockitoBean
    private OtpSender otpSender;

    @Test
    void rejectsAFarmerFromTheAdminApi() throws Exception {
        String bearer = login();

        mvc.perform(get("/api/v1/admin/me").header("Authorization", bearer))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("forbidden"));
    }

    @Test
    void placesAGuideInATopicStateAndDistrict() throws Exception {
        String bearer = login();
        makeAdmin();
        String id = json.readTree(mvc.perform(multipart("/api/v1/admin/guides")
                        .file(pdf("seeds.pdf"))
                        .param("code", "ludhiana-seeds")
                        .param("sourceTitle", "Ludhiana seeds")
                        .param("languages", "en")
                        .header("Authorization", bearer))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString()).get("id").asText();
        String cropId = crops.findAll().get(0).getId().toString();

        mvc.perform(get("/api/v1/admin/guides/" + id + "/placement").header("Authorization", bearer))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.topic").value("general"))
                .andExpect(jsonPath("$.regionCode").isEmpty())
                .andExpect(jsonPath("$.cropIds").isEmpty());

        mvc.perform(put("/api/v1/admin/guides/" + id + "/placement")
                        .header("Authorization", bearer)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"topic\":\"seeds\",\"regionCode\":\"punjab\",\"district\":\"  Ludhiana \",\"cropIds\":[\""
                                + cropId + "\",\"" + cropId + "\"]}"))
                .andExpect(status().isNoContent());

        mvc.perform(get("/api/v1/admin/guides/" + id + "/placement").header("Authorization", bearer))
                .andExpect(jsonPath("$.topic").value("seeds"))
                .andExpect(jsonPath("$.regionCode").value("punjab"))
                .andExpect(jsonPath("$.district").value("Ludhiana"))
                .andExpect(jsonPath("$.cropIds.length()").value(1));

        mvc.perform(put("/api/v1/admin/guides/" + id + "/placement")
                        .header("Authorization", bearer)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"topic\":\"seeds\",\"regionCode\":\"punjab\",\"cropIds\":[]}"))
                .andExpect(status().isNoContent());
        mvc.perform(get("/api/v1/admin/guides/" + id + "/placement").header("Authorization", bearer))
                .andExpect(jsonPath("$.district").isEmpty())
                .andExpect(jsonPath("$.cropIds").isEmpty());
    }

    @Test
    void rejectsAPlacementThatDoesNotMakeSense() throws Exception {
        String bearer = login();
        makeAdmin();
        String id = json.readTree(mvc.perform(multipart("/api/v1/admin/guides")
                        .file(pdf("pests.pdf"))
                        .param("code", "pest-note")
                        .param("sourceTitle", "Pest note")
                        .param("languages", "en")
                        .header("Authorization", bearer))
                .andReturn()
                .getResponse()
                .getContentAsString()).get("id").asText();
        String url = "/api/v1/admin/guides/" + id + "/placement";

        mvc.perform(put(url).header("Authorization", bearer).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"topic\":\"weather\",\"cropIds\":[]}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("invalid_request"));
        mvc.perform(put(url).header("Authorization", bearer).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"topic\":\"pests\",\"district\":\"Ludhiana\",\"cropIds\":[]}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("invalid_request"));
        mvc.perform(put(url).header("Authorization", bearer).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"topic\":\"pests\",\"regionCode\":\"atlantis\",\"cropIds\":[]}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("unknown_region"));
        mvc.perform(put(url).header("Authorization", bearer).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"topic\":\"pests\",\"cropIds\":[\"" + java.util.UUID.randomUUID() + "\"]}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("invalid_request"));
    }

    @Test
    void reviewsAGuideAndCountsReadsAndQuestions() throws Exception {
        String bearer = login();
        makeAdmin();

        String guideId = mvc.perform(multipart("/api/v1/admin/guides")
                        .file(pdf("note.pdf"))
                        .param("code", "aphids")
                        .param("sourceTitle", "Aphid note")
                        .param("languages", "hi")
                        .header("Authorization", bearer))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNotEmpty())
                .andReturn()
                .getResponse()
                .getContentAsString();
        String id = json.readTree(guideId).get("id").asText();

        mvc.perform(multipart("/api/v1/admin/guides")
                        .file(new MockMultipartFile("file", "note.txt", "text/plain", "hello".getBytes(StandardCharsets.UTF_8)))
                        .param("code", "bad-file")
                        .param("sourceTitle", "Bad")
                        .param("languages", "en")
                        .header("Authorization", bearer))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("invalid_file"));

        String summaryId = mvc.perform(post("/api/v1/admin/guides/" + id + "/summaries/hi")
                        .header("Authorization", bearer))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString();
        String summary = json.readTree(summaryId).get("id").asText();

        String edited = mvc.perform(put("/api/v1/admin/summaries/" + summary)
                        .header("Authorization", bearer)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title":"Aphids on cotton","version":0,"sections":[{"heading":"What to do","body":"Spray in the evening."}]}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.version").value(1))
                .andReturn()
                .getResponse()
                .getContentAsString();
        int version = json.readTree(edited).get("version").asInt();

        mvc.perform(put("/api/v1/admin/summaries/" + summary)
                        .header("Authorization", bearer)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title":"Stale","version":0,"sections":[{"heading":"What to do","body":"No."}]}
                                """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("stale_summary"));

        mvc.perform(post("/api/v1/admin/summaries/" + summary + "/submit")
                        .header("Authorization", bearer)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"version\":" + version + "}"))
                .andExpect(status().isNoContent());

        JsonNode afterSubmit = json.readTree(mvc.perform(get("/api/v1/admin/summaries/" + summary)
                        .header("Authorization", bearer))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString());

        mvc.perform(post("/api/v1/admin/summaries/" + summary + "/publish")
                        .header("Authorization", bearer)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"version\":" + afterSubmit.get("version").asInt() + "}"))
                .andExpect(status().isNoContent());

        mvc.perform(get("/api/v1/documents/" + id).param("lang", "hi"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.publishedBy").value("Dr. Test"))
                .andExpect(jsonPath("$.title").value("Aphids on cotton"));

        mvc.perform(post("/api/v1/documents/" + id + "/reads").param("lang", "hi").header("Authorization", bearer))
                .andExpect(status().isNoContent());
        mvc.perform(post("/api/v1/questions")
                        .header("Authorization", bearer)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"text\":\"How do I stop aphids?\",\"lang\":\"hi\"}"))
                .andExpect(status().isCreated());

        mvc.perform(get("/api/v1/admin/stats/overview").param("days", "7").header("Authorization", bearer))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.reads").value(1))
                .andExpect(jsonPath("$.questions").value(1));
        mvc.perform(get("/api/v1/admin/stats/questions").header("Authorization", bearer))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].text").value("how do i stop aphids?"))
                .andExpect(jsonPath("$[0].timesAsked").value(1));
    }

    @Test
    void hidesACropAndALanguage() throws Exception {
        String bearer = login();
        makeAdmin();

        mvc.perform(post("/api/v1/admin/crops")
                        .header("Authorization", bearer)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"code\":\"groundnut\",\"names\":{\"en\":\"Groundnut\",\"hi\":\"मूंगफली\"}}"))
                .andExpect(status().isCreated());

        JsonNode crops = json.readTree(mvc.perform(get("/api/v1/admin/crops").header("Authorization", bearer))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString());
        String cropId = null;
        for (JsonNode crop : crops) {
            if ("groundnut".equals(crop.get("code").asText())) {
                cropId = crop.get("id").asText();
            }
        }

        mvc.perform(get("/api/v1/catalog/crops").param("lang", "en"))
                .andExpect(jsonPath("$[?(@.code == 'groundnut')]").exists());

        mvc.perform(put("/api/v1/admin/crops/" + cropId)
                        .header("Authorization", bearer)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"active\":false,\"names\":{\"en\":\"Groundnut\"}}"))
                .andExpect(status().isNoContent());

        mvc.perform(get("/api/v1/catalog/crops").param("lang", "en"))
                .andExpect(jsonPath("$[?(@.code == 'groundnut')]").doesNotExist());

        mvc.perform(post("/api/v1/admin/languages")
                        .header("Authorization", bearer)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"code\":\"ta\",\"nativeName\":\"தமிழ்\",\"speechLocale\":\"ta-IN\"}"))
                .andExpect(status().isCreated());
        mvc.perform(get("/api/v1/languages"))
                .andExpect(jsonPath("$[?(@.code == 'ta')]").exists());
        mvc.perform(put("/api/v1/admin/languages/ta")
                        .header("Authorization", bearer)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nativeName\":\"தமிழ்\",\"speechLocale\":\"ta-IN\",\"enabled\":false}"))
                .andExpect(status().isNoContent());
        mvc.perform(get("/api/v1/languages"))
                .andExpect(jsonPath("$[?(@.code == 'ta')]").doesNotExist());
    }

    @Test
    void publishesAPastedYoutubeVideo() throws Exception {
        String bearer = login();
        makeAdmin();

        String created = mvc.perform(post("/api/v1/admin/videos")
                        .header("Authorization", bearer)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"code":"sowing-demo","expertName":"Dr. Meena Joshi","youtubeUrl":"https://youtu.be/dQw4w9WgXcQ","titles":[{"language":"en","title":"Sowing demo","description":"How to sow"}]}
                                """))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString();
        String id = json.readTree(created).get("id").asText();

        mvc.perform(post("/api/v1/admin/videos/" + id + "/publish").header("Authorization", bearer))
                .andExpect(status().isNoContent());
        mvc.perform(get("/api/v1/videos").param("lang", "en"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].youtubeVideoId").value("dQw4w9WgXcQ"))
                .andExpect(jsonPath("$[0].publishedBy").value("Dr. Test"));

        mvc.perform(post("/api/v1/admin/videos")
                        .header("Authorization", bearer)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"code":"not-a-link","expertName":"Dr. Meena Joshi","youtubeUrl":"https://example.com/nope"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("invalid_request"));
    }

    private String login() throws Exception {
        mvc.perform(post("/api/v1/auth/otp/request")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"phone\":\"" + PHONE + "\"}"))
                .andExpect(status().isOk());
        ArgumentCaptor<String> code = ArgumentCaptor.forClass(String.class);
        verify(otpSender).send(eq(E164), code.capture());
        String body = mvc.perform(post("/api/v1/auth/otp/verify")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"phone\":\"" + PHONE + "\",\"code\":\"" + code.getValue() + "\"}"))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();
        return "Bearer " + json.readTree(body).get("token").asText();
    }

    private void makeAdmin() {
        users.findByPhone(E164).ifPresent(user ->
                admins.save(new AdminUser(user.getId(), "Dr. Test", LocalDateTime.now())));
    }

    private static MockMultipartFile pdf(String name) {
        return new MockMultipartFile("file", name, "application/pdf", "%PDF-1.4\n".getBytes(StandardCharsets.UTF_8));
    }
}
