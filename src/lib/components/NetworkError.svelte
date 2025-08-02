<script>
  export let errorMessage = "Something went wrong, please try again later.";
  export let imageSrc = "/errors/404.svg"; 
</script>

<div class="error-container flex flex-col justify-center items-center h-screen">
  <img src={imageSrc} alt="Network Error" />
  <p class="error-message">{errorMessage}</p>
</div>


<style>
  /* .error-container {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    text-align: center;
    padding: 20px;
  } */
  .error-container img {
    max-width: 100%;
    height: auto;
    margin-bottom: 15px;
  }
  .error-message {
    font-size: 18px;
    color: #ff6b6b;
  }
</style>
