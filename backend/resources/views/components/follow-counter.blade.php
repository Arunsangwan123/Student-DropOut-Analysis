@props(['user'])

<span class="follow-counter" data-user-id="{{ $user->id }}">
    {{ $user->followers()->count() }}
</span>
