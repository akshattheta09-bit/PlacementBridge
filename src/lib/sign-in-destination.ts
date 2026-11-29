export const profileIntentCookie = 'placementbridge-profile-intent';

export function signInDestination(openProfile: boolean) {
  return openProfile ? '/portal?view=profile' : '/portal?start=1';
}
