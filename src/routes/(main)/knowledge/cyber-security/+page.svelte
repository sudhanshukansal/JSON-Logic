<!-- <script>
  import { goto } from "$app/navigation";

  // Sample cyber security blogs
  const cyberSecurityBlogs = [
    {
      slug: "protecting-your-data",
      title: "Protecting Your Data",
      image: "/images/cyber1.jpg",
    },
    {
      slug: "top-security-threats",
      title: "Top Security Threats",
      image: "/images/cyber2.jpg",
    },
    {
      slug: "safe-online-banking",
      title: "Safe Online Banking",
      image: "/images/cyber3.jpg",
    },
    {
      slug: "best-vpn-services",
      title: "Best VPN Services",
      image: "/images/cyber4.jpg",
    },
    {
      slug: "phishing-scams",
      title: "Phishing Scams to Avoid",
      image: "/images/cyber5.jpg",
    },
  ];

  function handleClick(slug) {
    goto(`/knowledge/cyber-security/${slug}`);
  }
</script>

<div class="p-6">
  <h1 class="text-3xl font-bold">Cyber Security Blogs</h1>
  <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
    {#each cyberSecurityBlogs as blog}
      <button
        class="p-6 bg-darkColor text-white rounded-lg cursor-pointer hover:bg-gray-800"
        on:click={() => handleClick(blog.slug)}
      >
        <img
          src={blog.image}
          alt={blog.title}
          class="w-full h-40 object-cover rounded-lg"
        />
        <h2 class="text-xl font-semibold mt-2">{blog.title}</h2>
      </button>
    {/each}
  </div>
</div> -->
