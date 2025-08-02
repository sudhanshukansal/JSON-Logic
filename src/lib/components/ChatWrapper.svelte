<script>
  import AskAiButton from "$lib/components/AskAIButton.svelte";
  import ChatModal from "$lib/components/ChatModal.svelte";

  let showChat = false;

  function handleOpenChat() {
    showChat = true;
  }

  function handleCloseChat() {
    showChat = false;
  }
</script>

<div class="">
  <AskAiButton on:openChat={handleOpenChat} />
  <ChatModal isOpen={showChat} onClose={handleCloseChat} />
</div>
