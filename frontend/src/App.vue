<template>
  <div class="container">
    <h1>Image Gallery</h1>

    <div v-if="loading" class="loading">Loading...</div>
    <div v-else class="gallery-grid">
      <div 
        v-for="img in images" 
        :key="img._id" 
        class="card"
        @click="openModal(img)"
      >
        <div class="image-wrapper">
          <img :src="uploadsBase + '/' + img.filename" :alt="img.description || img.originalName" />
        </div>
        <div class="card-info">
          <p class="title">{{ img.title || 'No Title' }}</p>
          <p class="description">{{ img.description || img.originalName }}</p>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div v-if="modalImage" class="modal" @click.self="closeModal">
      <div class="modal-content">
        <span class="close" @click="closeModal">&times;</span>
        <img :src="uploadsBase + '/' + modalImage.filename" />
        <h3>{{ modalImage.title || 'No Title' }}</h3>
        <p>{{ modalImage.description || modalImage.originalName }}</p>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";
import './style.css';

export default {
  data() {
    return {
      images: [],
      loading: false,
      uploadsBase: "http://localhost:4000/uploads",
      apiBase: "http://localhost:4000/api",
      modalImage: null, // สำหรับ popup
    };
  },
  mounted() {
    this.fetch();
  },
  methods: {
    async fetch() {
      this.loading = true;
      try {
        const res = await axios.get(this.apiBase + "/images");
        this.images = res.data;
      } catch (err) {
        console.error(err);
      }
      this.loading = false;
    },
    openModal(img) {
      this.modalImage = img;
    },
    closeModal() {
      this.modalImage = null;
    }
  }
};
</script>
