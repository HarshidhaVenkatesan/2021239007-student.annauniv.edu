const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Path to the JSON file for storing posts
const postsFilePath = path.join(__dirname, 'posts.json');

// Helper function to read posts from JSON file
function readPostsFromFile() {
    try {
        const data = fs.readFileSync(postsFilePath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        // If file doesn't exist or is empty, return empty array
        return [];
    }
}

// Helper function to write posts to JSON file
function writePostsToFile(posts) {
    fs.writeFileSync(postsFilePath, JSON.stringify(posts, null, 2));
}

// Initialize posts file if it doesn't exist
if (!fs.existsSync(postsFilePath)) {
    writePostsToFile([]);
}

// Validation function for post data
function validatePostData(data) {
    const errors = [];

    if (!data.title || typeof data.title !== 'string' || data.title.trim().length === 0) {
        errors.push('Title is required and must be a non-empty string');
    }

    if (!data.content || typeof data.content !== 'string' || data.content.trim().length === 0) {
        errors.push('Content is required and must be a non-empty string');
    }

    if (!data.author || typeof data.author !== 'string' || data.author.trim().length === 0) {
        errors.push('Author is required and must be a non-empty string');
    }

    return errors;
}

// Routes

// GET /posts - Retrieve a list of posts
app.get('/posts', (req, res) => {
    try {
        const posts = readPostsFromFile();
        res.status(200).json({
            success: true,
            data: posts,
            count: posts.length
        });
    } catch (error) {
        console.error('Error reading posts:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// GET /posts/:id - Retrieve a specific post by ID
app.get('/posts/:id', (req, res) => {
    try {
        const posts = readPostsFromFile();
        const post = posts.find(p => p.id === req.params.id);

        if (!post) {
            return res.status(404).json({
                success: false,
                message: 'Post not found'
            });
        }

        res.status(200).json({
            success: true,
            data: post
        });
    } catch (error) {
        console.error('Error reading post:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// POST /posts - Create a new post
app.post('/posts', (req, res) => {
    try {
        const validationErrors = validatePostData(req.body);
        if (validationErrors.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: validationErrors
            });
        }

        const posts = readPostsFromFile();
        const newPost = {
            id: uuidv4(),
            title: req.body.title.trim(),
            content: req.body.content.trim(),
            author: req.body.author.trim(),
            timestamp: new Date().toISOString(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        posts.push(newPost);
        writePostsToFile(posts);

        res.status(201).json({
            success: true,
            message: 'Post created successfully',
            data: newPost
        });
    } catch (error) {
        console.error('Error creating post:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// PUT /posts/:id - Update a post by ID
app.put('/posts/:id', (req, res) => {
    try {
        const posts = readPostsFromFile();
        const postIndex = posts.findIndex(p => p.id === req.params.id);

        if (postIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Post not found'
            });
        }

        const validationErrors = validatePostData(req.body);
        if (validationErrors.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: validationErrors
            });
        }

        const updatedPost = {
            ...posts[postIndex],
            title: req.body.title.trim(),
            content: req.body.content.trim(),
            author: req.body.author.trim(),
            updatedAt: new Date().toISOString()
        };

        posts[postIndex] = updatedPost;
        writePostsToFile(posts);

        res.status(200).json({
            success: true,
            message: 'Post updated successfully',
            data: updatedPost
        });
    } catch (error) {
        console.error('Error updating post:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// DELETE /posts/:id - Delete a post by ID
app.delete('/posts/:id', (req, res) => {
    try {
        const posts = readPostsFromFile();
        const postIndex = posts.findIndex(p => p.id === req.params.id);

        if (postIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Post not found'
            });
        }

        const deletedPost = posts.splice(postIndex, 1)[0];
        writePostsToFile(posts);

        res.status(200).json({
            success: true,
            message: 'Post deleted successfully',
            data: deletedPost
        });
    } catch (error) {
        console.error('Error deleting post:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        success: false,
        message: 'Something went wrong!'
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Endpoint not found'
    });
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

module.exports = app;
