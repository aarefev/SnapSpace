package org.snapspace.entity;

import jakarta.persistence.*;

import java.time.Instant;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "posts")
public class Post {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "author_id", nullable = false)
    private User author;

    @Column(columnDefinition = "text")
    private String caption;

    @Column(name = "image_data", nullable = false, columnDefinition = "bytea")
    private byte[] imageData;

    @Column(name = "image_content_type", nullable = false, length = 100)
    private String imageContentType;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @ManyToMany
    @JoinTable(name = "post_hashtags",
            joinColumns = @JoinColumn(name = "post_id"),
            inverseJoinColumns = @JoinColumn(name = "hashtag_id"))
    private Set<Hashtag> hashtags = new HashSet<>();

    @ManyToMany
    @JoinTable(name = "likes",
            joinColumns = @JoinColumn(name = "post_id"),
            inverseJoinColumns = @JoinColumn(name = "user_id"))
    private Set<User> likedBy = new HashSet<>();

    protected Post() {}

    public Post(User author, String caption,
                byte[] imageData, String imageContentType) {
        this.author = author;
        this.caption = caption;
        this.imageData = imageData;
        this.imageContentType = imageContentType;
    }

    public Long getId(){
        return id;
    }

    public User getAuthor(){
        return author;
    }

    public void setAuthor(User author){
        this.author = author;
    }

    public String getCaption(){
        return caption;
    }

    public void setCaption(String caption){
        this.caption = caption;
    }

    public byte[] getImageData(){
        return imageData;
    }

    public void setImageData(byte[] imageData){
        this.imageData = imageData;
    }

    public String getImageContentType(){
        return imageContentType;
    }

    public void setImageContentType(String imageContentType){
        this.imageContentType = imageContentType;
    }

    public Instant getCreatedAt(){
        return createdAt;
    }

    public Set<Hashtag> getHashtags(){
        return hashtags;
    }

    public Set<User> getLikedBy(){
        return likedBy;
    }
}
