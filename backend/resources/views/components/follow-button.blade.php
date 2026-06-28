@props(['user'])

@php
    $isFollowing = auth()->check() ? auth()->user()->followings()->where('followed_id', $user->id)->exists() : false;
@endphp

<button
    type="button"
    class="follow-btn"
    data-user-id="{{ $user->id }}"
    data-following="{{ $isFollowing ? 'true' : 'false' }}"
>
    {{ $isFollowing ? 'Unfollow' : 'Follow' }}
</button>

@once
<script>
document.addEventListener('DOMContentLoaded', function () {
    document.body.addEventListener('click', function (e) {
        if (e.target && e.target.classList.contains('follow-btn')) {
            const button = e.target;
            const userId = button.getAttribute('data-user-id');
            const isFollowing = button.getAttribute('data-following') === 'true';
            const url = isFollowing ? `/unfollow/${userId}` : `/follow/${userId}`;
            
            fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '{{ csrf_token() }}'
                }
            })
            .then(response => response.json())
            .then(data => {
                if (data.status) {
                    const newFollowingState = data.status === 'followed';
                    button.setAttribute('data-following', newFollowingState.toString());
                    button.innerText = newFollowingState ? 'Unfollow' : 'Follow';
                    
                    const counters = document.querySelectorAll(`.follow-counter[data-user-id="${userId}"]`);
                    counters.forEach(counter => {
                        counter.innerText = data.followers_count;
                    });
                }
            })
            .catch(error => console.error('Error:', error));
        }
    });
});
</script>
@endonce
