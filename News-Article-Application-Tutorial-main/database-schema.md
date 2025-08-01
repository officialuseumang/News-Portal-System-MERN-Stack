# News Article Application - Database Schema

## Entity Relationship Diagram

```mermaid
erDiagram
    User {
        ObjectId _id PK
        String username UK "required, unique"
        String email UK "required, unique"
        String password "required"
        String profilePicture "default: flaticon avatar"
        Boolean isAdmin "default: false"
        Boolean isActive "default: true"
        Date createdAt "auto-generated"
        Date updatedAt "auto-generated"
    }

    Post {
        ObjectId _id PK
        String userId FK "required, references User._id"
        String title "required, unique"
        String category "default: uncategorized"
        String image "default: pexels image"
        String imageUrl "nullable"
        String content "required"
        String slug "required, unique"
        Array likes "array of user IDs"
        Array dislikes "array of user IDs"
        Array shares "array of user IDs"
        Number numberOfLikes "default: 0"
        Number numberOfDislikes "default: 0"
        Number numberOfShares "default: 0"
        Date createdAt "auto-generated"
        Date updatedAt "auto-generated"
    }

    Comment {
        ObjectId _id PK
        String content "required"
        String postId FK "required, references Post._id"
        String userId FK "required, references User._id"
        Array likes "array of user IDs"
        Number numberOfLikes "default: 0"
        Date createdAt "auto-generated"
        Date updatedAt "auto-generated"
    }

    %% Relationships
    User ||--o{ Post : "creates"
    User ||--o{ Comment : "writes"
    Post ||--o{ Comment : "has"
    User }o--o{ Post : "likes/dislikes/shares"
    User }o--o{ Comment : "likes"
```

## Database Collections Overview

### Users Collection

- **Purpose**: Store user account information and authentication data
- **Key Features**:
  - Unique username and email constraints
  - Admin role management
  - Profile picture support
  - Account status tracking

### Posts Collection

- **Purpose**: Store news articles and blog posts
- **Key Features**:
  - Rich content with images
  - Category-based organization
  - URL-friendly slugs
  - Social engagement tracking (likes, dislikes, shares)
  - SEO-optimized structure

### Comments Collection

- **Purpose**: Store user comments on posts
- **Key Features**:
  - Threaded discussion support
  - Like system for comments
  - User attribution
  - Timestamp tracking

## Relationships

1. **User → Post (One-to-Many)**

   - Each user can create multiple posts
   - Each post belongs to one user (author)

2. **User → Comment (One-to-Many)**

   - Each user can write multiple comments
   - Each comment belongs to one user

3. **Post → Comment (One-to-Many)**

   - Each post can have multiple comments
   - Each comment belongs to one post

4. **User ↔ Post (Many-to-Many - Engagement)**

   - Users can like, dislike, or share multiple posts
   - Posts can be liked, disliked, or shared by multiple users

5. **User ↔ Comment (Many-to-Many - Likes)**
   - Users can like multiple comments
   - Comments can be liked by multiple users

## Technical Notes

- **Database**: MongoDB with Mongoose ODM
- **Timestamps**: All collections include automatic `createdAt` and `updatedAt` fields
- **References**: String-based foreign keys (MongoDB ObjectId as string)
- **Indexing**: Unique constraints on username, email, title, and slug fields
- **Default Values**: Comprehensive default values for optional fields
- **Validation**: Required field validation at schema level
