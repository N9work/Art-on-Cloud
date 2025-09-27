<template>
  <div class="container" style="max-width:900px;margin:20px auto">
    <h1>Image Gallery</h1>

    <!-- ฟอร์มอัปโหลด -->
    <form @submit.prevent="upload" style="margin-bottom:20px">
      <div>
        <input type="file" @change="onFileChange" accept="image/*" />
      </div>

      <div v-if="preview" style="margin:8px 0">
        <img :src="preview" style="max-width:200px; max-height:200px" />
      </div>

      <!-- ช่องกรอกชื่อรูป -->
      <div>
        <input v-model="title" placeholder="ชื่อรูป" />
      </div>

      <!-- ช่องกรอกคำอธิบาย -->
      <div>
        <input v-model="description" placeholder="คำอธิบายภาพ" />
      </div>

      <button type="submit" :disabled="!selectedFile">อัพโหลด</button>
    </form>

    <!-- แสดงรายการรูป -->
    <div v-if="loading">Loading...</div>
    <div
      v-else
      class="grid"
      style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px"
    >
      <div
        v-for="img in images"
        :key="img._id"
        style="border:1px solid #ddd;padding:8px;border-radius:8px"
      >
        <img
          :src="uploadsBase + '/' + img.filename"
          style="width:100%;height:150px;object-fit:cover;border-radius:4px"
        />
        <!-- แสดงชื่อ -->
        <h3 style="margin:6px 0;font-size:16px">{{ img.title || 'No Title' }}</h3>
        <!-- แสดงคำอธิบาย -->
        <p style="margin:6px 0;font-size:14px">{{ img.description || img.originalName }}</p>
        <small>{{ new Date(img.createdAt).toLocaleString() }}</small>

        <div style="margin-top:8px">
          <button @click="remove(img._id)">Delete</button>
        </div>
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
      selectedFile: null,
      preview: null,
      title: "",
      description: "",
      uploadsBase: "http://localhost:4000/uploads",
      apiBase: "http://localhost:4000/api",
    };
  },
  mounted() {
    this.fetch();
  },
  methods: {
    async fetch() {
      this.loading = true;
      const res = await axios.get(this.apiBase + "/images");
      this.images = res.data;
      this.loading = false;
    },
    onFileChange(e) {
      const f = e.target.files[0];
      if (!f) return;
      this.selectedFile = f;
      this.preview = URL.createObjectURL(f);
    },
    async upload() {
      if (!this.selectedFile) return alert("Select file");

      const fd = new FormData();
      fd.append("image", this.selectedFile);
      fd.append("title", this.title);
      fd.append("description", this.description);

      await axios.post(this.apiBase + "/images", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      this.selectedFile = null;
      this.preview = null;
      this.title = "";
      this.description = "";
      this.fetch();
    },
    async remove(id) {
      if (!confirm("ลบภาพนี้จริงหรือไม่?")) return;
      await axios.delete(this.apiBase + "/images/" + id);
      this.fetch();
    },
  },
};
</script>

<style>
/* เพิ่ม css ได้ */
</style>
