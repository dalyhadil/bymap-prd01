require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('../models/User');
const City = require('../models/City');
const Zone = require('../models/Zone');
const Post = require('../models/Post');
const Report = require('../models/Report');

async function seed() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        await Promise.all([
            Report.deleteMany({}),
            Post.deleteMany({}),
            Zone.deleteMany({}),
            City.deleteMany({}),
            User.deleteMany({})
        ]);

        const cities = await City.insertMany([
            { name: 'Tunis', code: 'TUN' },
            { name: 'Sousse', code: 'SOU' },
            { name: 'Sfax', code: 'SFA' }
        ]);

        const zoneData = [
            ['Centre Ville', 0], ['Lac', 0], ['Manar', 0], ['Mourouj', 0],
            ['Sahloul', 1], ['Hammam Sousse', 1], ['Khezama', 1],
            ['Sakiet Ezzit', 2], ['Route Gremda', 2], ['Centre Sfax', 2]
        ];

        const zones = await Zone.insertMany(
            zoneData.map(([name, cityIndex]) => ({
                name,
                city: cities[cityIndex]._id
            }))
        );

        const password = await bcrypt.hash('Demo1234!', 10);
        const users = [];

        for (let i = 0; i < 50; i++) {
            users.push({
                name: i === 0 ? 'Admin Demo' : `User ${i + 1}`,
                email: i === 0 ? 'admin@bymap.test'
                    : i === 1 ? 'moderator@bymap.test'
                    : `user${i + 1}@bymap.test`,
                password,
                role: i === 0 ? 'admin' : i === 1 ? 'moderator' : 'user'
            });
        }

        const createdUsers = await User.insertMany(users);
        const reasons = ['spam', 'scam', 'hateful_content', 'other'];
        const posts = [];

        for (let i = 0; i < 200; i++) {
            const zone = zones[i % zones.length];
            const city = cities[zoneData[i % zones.length][1]];
            const date = new Date(Date.now() - (i % 30) * 86400000);

            posts.push({
                author: createdUsers[2 + (i % 48)]._id,
                city: city._id,
                zone: zone.name,
                content: `Demo post number ${i + 1}: Community update and information.`,
                status: 'published',
                createdAt: date,
                updatedAt: date
            });
        }

        const createdPosts = await Post.insertMany(posts);
        const reports = [];

        for (let i = 0; i < 60; i++) {
            const date = new Date(Date.now() - (i % 30) * 86400000);

            reports.push({
                post: createdPosts[i * 3]._id,
                reporter: createdUsers[2 + (i % 48)]._id,
                reason: reasons[i % reasons.length],
                description: `Demo report number ${i + 1}`,
                status: 'pending',
                createdAt: date,
                updatedAt: date
            });
        }

        await Report.insertMany(reports);

        console.log('Seed completed successfully!');
        console.log('Cities: 3 | Zones: 10 | Users: 50');
        console.log('Posts: 200 | Reports: 60');
        console.log('Admin: admin@bymap.test');
        console.log('Moderator: moderator@bymap.test');
        console.log('Password for all accounts: Demo1234!');

    } catch (error) {
        console.error('Seed failed:', error);
    } finally {
        await mongoose.disconnect();
    }
}

seed();
