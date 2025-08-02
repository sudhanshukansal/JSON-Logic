<!-- <script>
  import { page } from "$app/state";

  let blogSlug = page.params.slug;

  const cyberSecurityBlogs = {
    "protecting-your-data": {
      title: "Protecting Your Data",
      content: "Tips to keep your data safe.",
      image: "/images/cyber1.jpg",
    },
    "top-security-threats": {
      title: "Top Security Threats",
      content: "Be aware of cyber threats.",
      image: "/images/cyber2.jpg",
    },
  };

  let blog = cyberSecurityBlogs[blogSlug];
</script>

{#if blog}
  <div class="p-6">
    <h1 class="text-3xl font-bold">{blog.title}</h1>
    <img src={blog.image} alt={blog.title} class="w-full h-auto my-4" />
    <p>{blog.content}</p>
  </div>
{:else}
  <p>Blog not found.</p>
{/if} -->
