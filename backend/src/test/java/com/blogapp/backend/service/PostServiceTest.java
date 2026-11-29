package com.blogapp.backend.service;

import com.blogapp.backend.dto.PostRequest;
import com.blogapp.backend.dto.PostResponse;
import com.blogapp.backend.entity.Post;
import com.blogapp.backend.entity.User;
import com.blogapp.backend.repository.PostRepository;
import com.blogapp.backend.repository.UserRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import static org.mockito.ArgumentMatchers.any;

import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
public class PostServiceTest {

    @Mock
    private PostRepository postRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private PostService postService;

    private User user;
    private Post post;

    @BeforeEach
    void setUp() {

        user = new User();

        user.setId(1L);
        user.setName("Test User");
        user.setEmail("test@example.com");

        post = new Post();

        post.setId(2L);
        post.setTitle("Test Post");
        post.setContent("Test Content");
        post.setAuthor(user);
    }

    @Test
    void createPost_shouldCreatePostSuccessfully() {

        PostRequest request = new PostRequest();

        request.setTitle("New Post");
        request.setContent("New Content");

        when(userRepository.findById(1L))
                .thenReturn(Optional.of(user));

        when(postRepository.save(any(Post.class)))
                .thenAnswer(invocation -> {

                    Post savedPost = invocation.getArgument(0);

                    savedPost.setId(3L);

                    return savedPost;
                });

        PostResponse response =
                postService.createPost(request, 1L);

        assertNotNull(response);

        assertEquals(3L, response.getId());
        assertEquals("New Post", response.getTitle());
        assertEquals("New Content", response.getContent());
        assertEquals(1L, response.getAuthorId());
        assertEquals("Test User", response.getAuthorName());

        verify(userRepository).findById(1L);
        verify(postRepository).save(any(Post.class));
    }

    @Test
    void updatePost_shouldUpdateOwnPostSuccessfully() {

        PostRequest request = new PostRequest();

        request.setTitle("Updated Title");
        request.setContent("Updated Content");

        when(postRepository.findById(2L))
                .thenReturn(Optional.of(post));

        when(postRepository.save(any(Post.class)))
                .thenReturn(post);

        PostResponse response =
                postService.updatePost(
                        2L,
                        request,
                        1L
                );

        assertEquals(
                "Updated Title",
                response.getTitle()
        );

        assertEquals(
                "Updated Content",
                response.getContent()
        );

        verify(postRepository).save(post);
    }

    @Test
    void updatePost_shouldRejectAnotherUser() {

        PostRequest request = new PostRequest();

        request.setTitle("Hacked Title");
        request.setContent("Hacked Content");

        when(postRepository.findById(2L))
                .thenReturn(Optional.of(post));

        ResponseStatusException exception =
                assertThrows(
                        ResponseStatusException.class,
                        () -> postService.updatePost(
                                2L,
                                request,
                                999L
                        )
                );

        assertEquals(
                403,
                exception.getStatusCode().value()
        );

        verify(postRepository, never())
                .save(any(Post.class));
    }

    @Test
    void deletePost_shouldDeleteOwnPostSuccessfully() {

        when(postRepository.findById(2L))
                .thenReturn(Optional.of(post));

        postService.deletePost(2L, 1L);

        verify(postRepository)
                .delete(post);
    }

    @Test
    void deletePost_shouldRejectAnotherUser() {

        when(postRepository.findById(2L))
                .thenReturn(Optional.of(post));

        ResponseStatusException exception =
                assertThrows(
                        ResponseStatusException.class,
                        () -> postService.deletePost(
                                2L,
                                999L
                        )
                );

        assertEquals(
                403,
                exception.getStatusCode().value()
        );

        verify(postRepository, never())
                .delete(any(Post.class));
    }

    @Test
    void getPostById_shouldReturnPost() {

        when(postRepository.findById(2L))
                .thenReturn(Optional.of(post));

        PostResponse response =
                postService.getPostById(2L);

        assertEquals(
                2L,
                response.getId()
        );

        assertEquals(
                "Test Post",
                response.getTitle()
        );

        assertEquals(
                "Test Content",
                response.getContent()
        );

        assertEquals(
                1L,
                response.getAuthorId()
        );

        assertEquals(
                "Test User",
                response.getAuthorName()
        );
    }

    @Test
    void getPostById_shouldReturn404WhenPostDoesNotExist() {

        when(postRepository.findById(999L))
                .thenReturn(Optional.empty());

        ResponseStatusException exception =
                assertThrows(
                        ResponseStatusException.class,
                        () -> postService.getPostById(999L)
                );

        assertEquals(
                404,
                exception.getStatusCode().value()
        );
    }
}