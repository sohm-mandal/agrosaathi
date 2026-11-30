package com.agro.auth;

import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.mockito.ArgumentCaptor;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

/** Logs a test user in through the real API and returns the Authorization header value. */
public final class TestLogin {

    private TestLogin() {
    }

    /** {@code otpSender} must be the {@code @MockitoBean} replacing the real sender. */
    public static String bearer(MockMvc mvc, OtpSender otpSender, ObjectMapper json, String tenDigitPhone)
            throws Exception {
        mvc.perform(post("/api/v1/auth/otp/request")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"phone\":\"" + tenDigitPhone + "\"}"))
                .andExpect(status().isOk());

        ArgumentCaptor<String> code = ArgumentCaptor.forClass(String.class);
        verify(otpSender).send(eq("+91" + tenDigitPhone), code.capture());

        String response = mvc.perform(post("/api/v1/auth/otp/verify")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"phone\":\"" + tenDigitPhone + "\",\"code\":\"" + code.getValue() + "\"}"))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();
        return "Bearer " + json.readTree(response).get("token").asText();
    }
}
