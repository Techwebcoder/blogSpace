package com.blogapp.backend.controller;

import com.blogapp.backend.dto.PostResponse;
import com.blogapp.backend.dto.PostRequest;
import com.blogapp.backend.service.PostService;

import org.junit.jupiter.api.Test;

import org.mockito.InjectMocks;
import org.mockito.Mock;

import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.test.web.servlet.MockMvc;

import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;

import static org.mockito.Mockito.when;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

public class PostControllerTest {

    @Mock
    private PostService postService;

    @InjectMocks
    private PostController postController;

    private MockMvc mockMvc;

    private Authentication authentication;

    @org.junit.jupiter.api.BeforeEach
    void setUp() {

        org.mockito.MockitoAnnotations.openMocks(this);

        mockMvc = MockMvcBuilders
                .standaloneSetup(postController)
                .build();

        authentication =
                new UsernamePasswordAuthenticationToken(
                        "test@example.com",
                        null
                );

        ((UsernamePasswordAuthenticationToken) authentication)
                .setDetails(1L);
    }

    @Test
    void getAllPosts_shouldReturn200() throws Exception {

        PostResponse post =
                new PostResponse(
                        1L,
                        "Test Post",
                        "Test Content",
                        1L,
                        "Test User",
                        null,
                        null
                );

        when(postService.getAllPosts())
                .thenReturn(List.of(post));

        mockMvc.perform(
                        get("/api/posts")
                )
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(1))
                .andExpect(jsonPath("$[0].title")
                        .value("Test Post"))
                .andExpect(jsonPath("$[0].authorName")
                        .value("Test User"));
    }

    @Test
    void getPostById_shouldReturn200() throws Exception {

        PostResponse post =
                new PostResponse(
                        1L,
                        "Test Post",
                        "Test Content",
                        1L,
                        "Test User",
                        null,
                        null
                );

        when(postService.getPostById(1L))
                .thenReturn(post);

        mockMvc.perform(
                        get("/api/posts/1")
                )
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.title")
                        .value("Test Post"))
                .andExpect(jsonPath("$.content")
                        .value("Test Content"));
    }

    @Test
    void createPost_shouldReturn201() throws Exception {

        PostResponse response =
                new PostResponse(
                        2L,
                        "New Post",
                        "New Content",
                        1L,
                        "Test User",
                        null,
                        null
                );

        when(postService.createPost(
                any(PostRequest.class),
                eq(1L)
        )).thenReturn(response);

        mockMvc.perform(
                        post("/api/posts")
                                .principal(authentication)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                    {
                                        "title": "New Post",
                                        "content": "New Content"
                                    }
                                    """)
                )
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(2))
                .andExpect(jsonPath("$.title")
                        .value("New Post"))
                .andExpect(jsonPath("$.authorId")
                        .value(1));
    }

    @Test
    void updatePost_shouldReturn200() throws Exception {

        PostResponse response =
                new PostResponse(
                        1L,
                        "Updated Post",
                        "Updated Content",
                        1L,
                        "Test User",
                        null,
                        null
                );

        when(postService.updatePost(
                eq(1L),
                any(PostRequest.class),
                eq(1L)
        )).thenReturn(response);

        mockMvc.perform(
                        put("/api/posts/1")
                                .principal(authentication)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("""
                                    {
                                        "title": "Updated Post",
                                        "content": "Updated Content"
                                    }
                                    """)
                )
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title")
                        .value("Updated Post"))
                .andExpect(jsonPath("$.content")
                        .value("Updated Content"));
    }

    @Test
    void deletePost_shouldReturn204() throws Exception {

        mockMvc.perform(
                        delete("/api/posts/1")
                                .principal(authentication)
                )
                .andExpect(status().isNoContent());
    }
}