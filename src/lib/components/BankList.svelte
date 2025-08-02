<script>
  import { send, receive } from "$lib/animation/transition";

  export let todos = [];
  export let remove;

  // Ensuring exported props for better reactivity
</script>

<ul class="todos">
  {#each todos as todo (todo.id)}
    <li
      class={{ done: todo.done }}
      in:receive={{ key: todo.id }}
      out:send={{ key: todo.id }}
    >
      <label>
        <input type="checkbox" bind:checked={todo.done} />
        <span>{todo.description}</span>
        <button on:click={() => remove(todo)} aria-label="Remove"></button>
      </label>
    </li>
  {/each}
</ul>

<style>
  .todos {
    list-style: none;
    padding: 0;
  }

  li {
    display: flex;
    align-items: center;
    margin-bottom: 1rem;
  }

  .done span {
    text-decoration: line-through;
    color: gray;
  }

  label {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
  }

  span {
    flex: 1;
  }

  button {
    background-image: url("./remove.svg");
    background-size: cover;
    background-color: transparent;
    border: none;
    width: 24px;
    height: 24px;
    cursor: pointer;
  }
</style>
