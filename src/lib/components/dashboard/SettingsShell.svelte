<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { User } from '@supabase/supabase-js';
	import SettingsSidebar from './SettingsSidebar.svelte';
	import type { Profile } from '#lib/types';

	interface Props {
		user: User;
		profile: Profile | null;
		active: 'profile' | 'password' | 'pin';
		children: Snippet;
	}

	let { user, profile, active, children }: Props = $props();
</script>

<div class="mx-auto w-full max-w-7xl">
	<div class="grid gap-6 lg:grid-cols-[19rem_1fr]">
		<div class="hidden lg:block">
			<SettingsSidebar {user} {profile} {active} />
		</div>
		<div class="min-w-0">
			{@render children()}
		</div>
	</div>
</div>
