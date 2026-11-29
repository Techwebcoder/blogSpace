package com.blogapp.backend;

import com.blogapp.backend.dto.AuthResponse;
import com.blogapp.backend.dto.LoginRequest;
import com.blogapp.backend.dto.PostRequest;
import com.blogapp.backend.dto.PostResponse;
import com.blogapp.backend.dto.RegisterRequest;
import com.blogapp.backend.repository.PostRepository;
import com.blogapp.backend.repository.UserRepository;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;


import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import org.springframework.web.context.WebApplicationContext;

import tools.jackson.databind.ObjectMapper;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;

import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;


@SpringBootTest
public class ApiIntegrationTest {

    @Autowired
    private WebApplicationContext webApplicationContext;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PostRepository postRepository;

    private MockMvc mockMvc;

    private final List<Long> createdUserIds =
            new ArrayList<>();

    private final List<Long> createdPostIds =
            new ArrayList<>();


    // =========================================================
    // SETUP
    // =========================================================

    @BeforeEach
    void setUp() {

        mockMvc =
                MockMvcBuilders
                        .webAppContextSetup(
                                webApplicationContext
                        )
                        .apply(
                                springSecurity()
                        )
                        .build();
    }


    // =========================================================
    // CLEANUP
    // =========================================================

    @AfterEach
    void cleanup() {

        /*
         * Posts must be deleted before users because
         * posts contain a foreign-key reference to users.
         */
        for (Long postId : createdPostIds) {

            if (postRepository.existsById(postId)) {
                postRepository.deleteById(postId);
            }
        }

        for (Long userId : createdUserIds) {

            if (userRepository.existsById(userId)) {
                userRepository.deleteById(userId);
            }
        }

        createdPostIds.clear();
        createdUserIds.clear();
    }


    // =========================================================
    // REGISTER
    // =========================================================

    @Test
    void register_shouldReturn201() throws Exception {

        RegisterRequest request =
                new RegisterRequest();

        request.setName(
                "Integration Test User"
        );

        request.setEmail(
                uniqueEmail()
        );

        request.setPassword(
                "password123"
        );

        String responseBody =
                mockMvc.perform(
                                post("/api/auth/register")
                                        .contentType(
                                                MediaType.APPLICATION_JSON
                                        )
                                        .content(
                                                objectMapper.writeValueAsString(
                                                        request
                                                )
                                        )
                        )
                        .andExpect(
                                status().isCreated()
                        )
                        .andReturn()
                        .getResponse()
                        .getContentAsString();

        AuthResponse response =
                objectMapper.readValue(
                        responseBody,
                        AuthResponse.class
                );

        assertNotNull(
                response.getId()
        );

        assertEquals(
                "Integration Test User",
                response.getName()
        );

        assertEquals(
                request.getEmail(),
                response.getEmail()
        );

        assertNotNull(
                response.getToken()
        );

        createdUserIds.add(
                response.getId()
        );
    }


    // =========================================================
    // LOGIN
    // =========================================================

    @Test
    void login_shouldReturn200AndJwt()
            throws Exception {

        String email =
                uniqueEmail();

        registerUser(
                "Login Test User",
                email,
                "password123"
        );

        LoginRequest request =
                new LoginRequest();

        request.setEmail(email);
        request.setPassword(
                "password123"
        );

        String responseBody =
                mockMvc.perform(
                                post("/api/auth/login")
                                        .contentType(
                                                MediaType.APPLICATION_JSON
                                        )
                                        .content(
                                                objectMapper.writeValueAsString(
                                                        request
                                                )
                                        )
                        )
                        .andExpect(
                                status().isOk()
                        )
                        .andReturn()
                        .getResponse()
                        .getContentAsString();

        AuthResponse response =
                objectMapper.readValue(
                        responseBody,
                        AuthResponse.class
                );

        assertNotNull(
                response.getToken()
        );

        assertFalse(
                response.getToken().isBlank()
        );
    }


    // =========================================================
    // WRONG PASSWORD
    // =========================================================

    @Test
    void login_withWrongPassword_shouldReturn401()
            throws Exception {

        String email =
                uniqueEmail();

        registerUser(
                "Wrong Password User",
                email,
                "password123"
        );

        LoginRequest request =
                new LoginRequest();

        request.setEmail(email);
        request.setPassword(
                "wrong-password"
        );

        mockMvc.perform(
                        post("/api/auth/login")
                                .contentType(
                                        MediaType.APPLICATION_JSON
                                )
                                .content(
                                        objectMapper.writeValueAsString(
                                                request
                                        )
                                )
                )
                .andExpect(
                        status().isUnauthorized()
                );
    }


    // =========================================================
    // DUPLICATE EMAIL
    // =========================================================

    @Test
    void duplicateRegistration_shouldReturn409()
            throws Exception {

        String email =
                uniqueEmail();

        registerUser(
                "Duplicate User",
                email,
                "password123"
        );

        RegisterRequest request =
                new RegisterRequest();

        request.setName(
                "Another User"
        );

        request.setEmail(
                email
        );

        request.setPassword(
                "password123"
        );

        mockMvc.perform(
                        post("/api/auth/register")
                                .contentType(
                                        MediaType.APPLICATION_JSON
                                )
                                .content(
                                        objectMapper.writeValueAsString(
                                                request
                                        )
                                )
                )
                .andExpect(
                        status().isConflict()
                );
    }


    // =========================================================
    // GET POSTS
    // =========================================================

    @Test
    void getPosts_withoutAuthentication_shouldReturn200()
            throws Exception {

        mockMvc.perform(
                        get("/api/posts")
                )
                .andExpect(
                        status().isOk()
                );
    }


    // =========================================================
    // GET NONEXISTENT POST
    // =========================================================

    @Test
    void getNonexistentPost_shouldReturn404()
            throws Exception {

        mockMvc.perform(
                        get("/api/posts/999999999")
                )
                .andExpect(
                        status().isNotFound()
                );
    }


    // =========================================================
    // CREATE WITHOUT AUTH
    // =========================================================

    @Test
    void createPost_withoutAuthentication_shouldReturn401()
            throws Exception {

        PostRequest request =
                new PostRequest();

        request.setTitle(
                "Unauthorized Post"
        );

        request.setContent(
                "This post should not be created."
        );

        mockMvc.perform(
                        post("/api/posts")
                                .contentType(
                                        MediaType.APPLICATION_JSON
                                )
                                .content(
                                        objectMapper.writeValueAsString(
                                                request
                                        )
                                )
                )
                .andExpect(
                        status().isUnauthorized()
                );
    }


    // =========================================================
    // CREATE WITH AUTH
    // =========================================================

    @Test
    void createPost_withAuthentication_shouldReturn201()
            throws Exception {

        AuthResponse auth =
                registerAndLogin(
                        "Post Author",
                        uniqueEmail(),
                        "password123"
                );

        PostResponse post =
                createPost(
                        auth.getToken(),
                        "Integration Test Post",
                        "This post was created through the API."
                );

        assertNotNull(
                post.getId()
        );

        assertEquals(
                "Integration Test Post",
                post.getTitle()
        );

        assertEquals(
                "This post was created through the API.",
                post.getContent()
        );

        assertEquals(
                auth.getId(),
                post.getAuthorId()
        );
    }


    // =========================================================
    // INVALID POST
    // =========================================================

    @Test
    void createPost_withInvalidData_shouldReturn400()
            throws Exception {

        AuthResponse auth =
                registerAndLogin(
                        "Validation User",
                        uniqueEmail(),
                        "password123"
                );

        PostRequest request =
                new PostRequest();

        request.setTitle("");
        request.setContent("");

        mockMvc.perform(
                        post("/api/posts")
                                .header(
                                        HttpHeaders.AUTHORIZATION,
                                        "Bearer " +
                                                auth.getToken()
                                )
                                .contentType(
                                        MediaType.APPLICATION_JSON
                                )
                                .content(
                                        objectMapper.writeValueAsString(
                                                request
                                        )
                                )
                )
                .andExpect(
                        status().isBadRequest()
                );
    }


    // =========================================================
    // UPDATE OWN POST
    // =========================================================

    @Test
    void updateOwnPost_shouldReturn200()
            throws Exception {

        AuthResponse auth =
                registerAndLogin(
                        "Post Owner",
                        uniqueEmail(),
                        "password123"
                );

        PostResponse post =
                createPost(
                        auth.getToken(),
                        "Original Title",
                        "Original content"
                );

        PostRequest request =
                new PostRequest();

        request.setTitle(
                "Updated Title"
        );

        request.setContent(
                "Updated content"
        );

        String responseBody =
                mockMvc.perform(
                                put(
                                        "/api/posts/" +
                                                post.getId()
                                )
                                        .header(
                                                HttpHeaders.AUTHORIZATION,
                                                "Bearer " +
                                                        auth.getToken()
                                        )
                                        .contentType(
                                                MediaType.APPLICATION_JSON
                                        )
                                        .content(
                                                objectMapper.writeValueAsString(
                                                        request
                                                )
                                        )
                        )
                        .andExpect(
                                status().isOk()
                        )
                        .andReturn()
                        .getResponse()
                        .getContentAsString();

        PostResponse response =
                objectMapper.readValue(
                        responseBody,
                        PostResponse.class
                );

        assertEquals(
                "Updated Title",
                response.getTitle()
        );

        assertEquals(
                "Updated content",
                response.getContent()
        );
    }


    // =========================================================
    // UPDATE ANOTHER USER'S POST
    // =========================================================

    @Test
    void updateAnotherUsersPost_shouldReturn403()
            throws Exception {

        AuthResponse owner =
                registerAndLogin(
                        "Owner User",
                        uniqueEmail(),
                        "password123"
                );

        AuthResponse anotherUser =
                registerAndLogin(
                        "Another User",
                        uniqueEmail(),
                        "password123"
                );

        PostResponse post =
                createPost(
                        owner.getToken(),
                        "Owner Post",
                        "Owner content"
                );

        PostRequest request =
                new PostRequest();

        request.setTitle(
                "Hacked Title"
        );

        request.setContent(
                "Hacked content"
        );

        mockMvc.perform(
                        put(
                                "/api/posts/" +
                                        post.getId()
                        )
                                .header(
                                        HttpHeaders.AUTHORIZATION,
                                        "Bearer " +
                                                anotherUser.getToken()
                                )
                                .contentType(
                                        MediaType.APPLICATION_JSON
                                )
                                .content(
                                        objectMapper.writeValueAsString(
                                                request
                                        )
                                )
                )
                .andExpect(
                        status().isForbidden()
                );
    }


    // =========================================================
    // DELETE OWN POST
    // =========================================================

    @Test
    void deleteOwnPost_shouldReturn204()
            throws Exception {

        AuthResponse auth =
                registerAndLogin(
                        "Delete User",
                        uniqueEmail(),
                        "password123"
                );

        PostResponse post =
                createPost(
                        auth.getToken(),
                        "Post To Delete",
                        "This post will be deleted."
                );

        mockMvc.perform(
                        delete(
                                "/api/posts/" +
                                        post.getId()
                        )
                                .header(
                                        HttpHeaders.AUTHORIZATION,
                                        "Bearer " +
                                                auth.getToken()
                                )
                )
                .andExpect(
                        status().isNoContent()
                );

        createdPostIds.remove(
                post.getId()
        );

        mockMvc.perform(
                        get(
                                "/api/posts/" +
                                        post.getId()
                        )
                )
                .andExpect(
                        status().isNotFound()
                );
    }


    // =========================================================
    // DELETE ANOTHER USER'S POST
    // =========================================================

    @Test
    void deleteAnotherUsersPost_shouldReturn403()
            throws Exception {

        AuthResponse owner =
                registerAndLogin(
                        "Delete Owner",
                        uniqueEmail(),
                        "password123"
                );

        AuthResponse anotherUser =
                registerAndLogin(
                        "Delete Another User",
                        uniqueEmail(),
                        "password123"
                );

        PostResponse post =
                createPost(
                        owner.getToken(),
                        "Protected Post",
                        "Only the owner can delete this."
                );

        mockMvc.perform(
                        delete(
                                "/api/posts/" +
                                        post.getId()
                        )
                                .header(
                                        HttpHeaders.AUTHORIZATION,
                                        "Bearer " +
                                                anotherUser.getToken()
                                )
                )
                .andExpect(
                        status().isForbidden()
                );
    }


    // =========================================================
    // LOGOUT
    // =========================================================

    @Test
    void logout_withAuthentication_shouldReturn200()
            throws Exception {

        AuthResponse auth =
                registerAndLogin(
                        "Logout User",
                        uniqueEmail(),
                        "password123"
                );

        mockMvc.perform(
                        post("/api/auth/logout")
                                .header(
                                        HttpHeaders.AUTHORIZATION,
                                        "Bearer " +
                                                auth.getToken()
                                )
                )
                .andExpect(
                        status().isOk()
                );
    }


    @Test
    void logout_withoutAuthentication_shouldReturn401()
            throws Exception {

        mockMvc.perform(
                        post("/api/auth/logout")
                )
                .andExpect(
                        status().isUnauthorized()
                );
    }


    // =========================================================
    // HELPER: REGISTER + LOGIN
    // =========================================================

    private AuthResponse registerAndLogin(
            String name,
            String email,
            String password
    ) throws Exception {

        registerUser(
                name,
                email,
                password
        );

        LoginRequest request =
                new LoginRequest();

        request.setEmail(email);
        request.setPassword(password);

        String responseBody =
                mockMvc.perform(
                                post("/api/auth/login")
                                        .contentType(
                                                MediaType.APPLICATION_JSON
                                        )
                                        .content(
                                                objectMapper.writeValueAsString(
                                                        request
                                                )
                                        )
                        )
                        .andExpect(
                                status().isOk()
                        )
                        .andReturn()
                        .getResponse()
                        .getContentAsString();

        return objectMapper.readValue(
                responseBody,
                AuthResponse.class
        );
    }


    // =========================================================
    // HELPER: REGISTER
    // =========================================================

    private void registerUser(
            String name,
            String email,
            String password
    ) throws Exception {

        RegisterRequest request =
                new RegisterRequest();

        request.setName(name);
        request.setEmail(email);
        request.setPassword(password);

        String responseBody =
                mockMvc.perform(
                                post("/api/auth/register")
                                        .contentType(
                                                MediaType.APPLICATION_JSON
                                        )
                                        .content(
                                                objectMapper.writeValueAsString(
                                                        request
                                                )
                                        )
                        )
                        .andExpect(
                                status().isCreated()
                        )
                        .andReturn()
                        .getResponse()
                        .getContentAsString();

        AuthResponse response =
                objectMapper.readValue(
                        responseBody,
                        AuthResponse.class
                );

        createdUserIds.add(
                response.getId()
        );
    }


    // =========================================================
    // HELPER: CREATE POST
    // =========================================================

    private PostResponse createPost(
            String token,
            String title,
            String content
    ) throws Exception {

        PostRequest request =
                new PostRequest();

        request.setTitle(title);
        request.setContent(content);

        String responseBody =
                mockMvc.perform(
                                post("/api/posts")
                                        .header(
                                                HttpHeaders.AUTHORIZATION,
                                                "Bearer " +
                                                        token
                                        )
                                        .contentType(
                                                MediaType.APPLICATION_JSON
                                        )
                                        .content(
                                                objectMapper.writeValueAsString(
                                                        request
                                                )
                                        )
                        )
                        .andExpect(
                                status().isCreated()
                        )
                        .andReturn()
                        .getResponse()
                        .getContentAsString();

        PostResponse response =
                objectMapper.readValue(
                        responseBody,
                        PostResponse.class
                );

        createdPostIds.add(
                response.getId()
        );

        return response;
    }


    // =========================================================
    // HELPER: UNIQUE EMAIL
    // =========================================================

    private String uniqueEmail() {

        return "integration-"
                + UUID.randomUUID()
                + "@example.com";
    }
}