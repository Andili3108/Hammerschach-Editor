'use strict';

if(authOpenBtn) authOpenBtn.addEventListener('click', () => openAuthDialog('login'));
if(profileOpenBtn) profileOpenBtn.addEventListener('click', () => openAuthDialog('login'));
if(membersOpenBtn) membersOpenBtn.addEventListener('click', openMembersDialog);
if(tournamentsOpenBtn) tournamentsOpenBtn.addEventListener('click', openTournamentDialog);
if(tournamentCloseBtn) tournamentCloseBtn.addEventListener('click', closeTournamentDialog);
if(tournamentDetailCloseBtn) tournamentDetailCloseBtn.addEventListener('click', closeTournamentDialog);
if(tournamentCreateOpenBtn) tournamentCreateOpenBtn.addEventListener('click', () => openTournamentCreateDialog(''));
if(tournamentBackToListBtn) tournamentBackToListBtn.addEventListener('click', () => openTournamentSelection(tournamentActiveListTab, true));
if(tournamentDetailEditBtn) tournamentDetailEditBtn.addEventListener('click', () => openTournamentCreateDialog(tournamentSelectedId));
if(tournamentPublishBtn) tournamentPublishBtn.addEventListener('click', publishSelectedTournament);
if(tournamentJoinBtn) tournamentJoinBtn.addEventListener('click', joinSelectedTournament);
if(tournamentCheckInBtn) tournamentCheckInBtn.addEventListener('click', checkInSelectedTournament);
if(tournamentArenaJoinBtn) tournamentArenaJoinBtn.addEventListener('click', joinRunningArena);
if(tournamentArenaPauseBtn) tournamentArenaPauseBtn.addEventListener('click', toggleArenaPause);
if(tournamentWithdrawBtn) tournamentWithdrawBtn.addEventListener('click', withdrawSelectedTournament);
if(tournamentStartBtn) tournamentStartBtn.addEventListener('click', startSelectedTournament);
if(tournamentLobbyViewBtn) tournamentLobbyViewBtn.addEventListener('click', () => openTournamentDialog(tournamentLobbyViewBtn.dataset.tournamentId || ''));
if(tournamentLobbyLaterBtn) tournamentLobbyLaterBtn.addEventListener('click', () => {
  tournamentBannerDismissedId = tournamentLobbyViewBtn ? String(tournamentLobbyViewBtn.dataset.tournamentId || '') : '';
  updateTournamentNotificationUi();
});
if(tournamentCreateCancelBtn) tournamentCreateCancelBtn.addEventListener('click', closeTournamentCreateDialog);
if(tournamentCreateForm) tournamentCreateForm.addEventListener('submit', saveTournamentDraft);
if(tournamentThemeCheckbox) tournamentThemeCheckbox.addEventListener('change', () => {
  updateTournamentThemeUi();
  if(tournamentThemeCheckbox.checked && !tournamentEditingTheme) openThemePicker();
});
if(tournamentThemeChooseBtn) tournamentThemeChooseBtn.addEventListener('click', openThemePicker);
if(themePickerSearch) themePickerSearch.addEventListener('input', renderThemePickerList);
if(themePickerGroup) themePickerGroup.addEventListener('change', renderThemePickerList);
if(themePickerCancelBtn) themePickerCancelBtn.addEventListener('click', closeThemePicker);
if(themePickerApplyBtn) themePickerApplyBtn.addEventListener('click', applyThemePickerSelection);
if(themePickerBackdrop) themePickerBackdrop.addEventListener('click', event => { if(event.target === themePickerBackdrop) closeThemePicker(); });
if(tournamentModeSelect) tournamentModeSelect.addEventListener('change', () => {
  updateTournamentModeUi();
});
if(tournamentPlayersSelect) tournamentPlayersSelect.addEventListener('change', updateTournamentKnockoutPreview);
tournamentTypeButtons.forEach(button => {
  button.addEventListener('click', () => updateTournamentTypeUi(button.dataset.tournamentType));
});
// Badges und geschlossene Übersichten brauchen keinen Live-Takt.
let backgroundOverviewLastAt = Date.now();
let backgroundOverviewBusy = false;
async function refreshBackgroundOverview(resume){
  if(document.hidden || !onlineAuthToken || !onlineAuthUser || backgroundOverviewBusy) return;
  const detailOpen = !!(tournamentBackdrop && !tournamentBackdrop.hidden);
  const interval = resume ? 30000 : (detailOpen ? 120000 : 600000);
  if(Date.now() - backgroundOverviewLastAt < interval) return;
  backgroundOverviewLastAt = Date.now();
  backgroundOverviewBusy = true;
  try{
    const requests = [
      loadTournaments({keepDetail:!!(detailOpen && tournamentSelectedId)}),
      refreshOpenOffersBadge(),
      loadInfoCenter()
    ];
    // Der geöffnete Partien-Dialog hat bereits einen eigenen Minutentakt.
    if(!dailyGamesBackdrop || dailyGamesBackdrop.hidden) requests.push(loadDailyGames({silent:true}));
    await Promise.allSettled(requests);
  } finally { backgroundOverviewBusy = false; }
}
window.setInterval(() => { void refreshBackgroundOverview(false); }, 60000);
document.addEventListener('visibilitychange', () => { void refreshBackgroundOverview(true); });
window.addEventListener('focus', () => { void refreshBackgroundOverview(true); });
tournamentListTabButtons.forEach(button => {
  button.addEventListener('click', () => setTournamentListTab(button.dataset.tournamentListTab, false));
  button.addEventListener('keydown', event => {
    if(event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const index = tournamentListTabButtons.indexOf(button);
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    const next = tournamentListTabButtons[(index + direction + tournamentListTabButtons.length) % tournamentListTabButtons.length];
    if(next) setTournamentListTab(next.dataset.tournamentListTab, true);
  });
});
tournamentTabButtons.forEach(button => {
  button.addEventListener('click', () => setTournamentTab(button.dataset.tournamentTab, false));
  button.addEventListener('keydown', event => {
    if(event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const index = tournamentTabButtons.indexOf(button);
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    const next = tournamentTabButtons[(index + direction + tournamentTabButtons.length) % tournamentTabButtons.length];
    if(next) setTournamentTab(next.dataset.tournamentTab, true);
  });
});
if(tournamentBackdrop) tournamentBackdrop.addEventListener('click', event => { if(event.target === tournamentBackdrop) closeTournamentDialog(); });
if(tournamentCreateBackdrop) tournamentCreateBackdrop.addEventListener('click', event => { if(event.target === tournamentCreateBackdrop) closeTournamentCreateDialog(); });
document.addEventListener('keydown', event => {
  if(event.key !== 'Escape') return;
  if(themePickerBackdrop && !themePickerBackdrop.hidden){
    event.preventDefault();
    closeThemePicker();
  } else if(tournamentCreateBackdrop && !tournamentCreateBackdrop.hidden){
    event.preventDefault();
    closeTournamentCreateDialog();
  } else if(tournamentBackdrop && !tournamentBackdrop.hidden){
    event.preventDefault();
    closeTournamentDialog();
  }
});
if(visitorBoardLoginBtn) visitorBoardLoginBtn.addEventListener('click', () => openAuthDialog('login'));
if(authCancelBtn) authCancelBtn.addEventListener('click', closeAuthDialog);
document.getElementById('visitorRegisterBtn').addEventListener('click', () => openAuthDialog('register'));
const logoutDialog = document.getElementById('logoutDialog');
const logoutConfirm = document.getElementById('logoutConfirm');
const logoutCancel = document.getElementById('logoutCancel');
function requestLogout(){
  if(onlineAuthToken && onlineAuthUser && !logoutDialog.open) logoutDialog.showModal();
}
document.querySelectorAll('.session-toggle').forEach(button => {
  button.addEventListener('click', () => {
    if(onlineAuthToken && onlineAuthUser) requestLogout();
    else openAuthDialog('login');
  });
});
logoutCancel.addEventListener('click', () => logoutDialog.close());
logoutDialog.addEventListener('cancel', event => {
  if(logoutConfirm.disabled) event.preventDefault();
});
logoutConfirm.addEventListener('click', async () => {
  if(!logoutDialog.open || logoutConfirm.disabled) return;
  logoutConfirm.disabled = true;
  logoutCancel.disabled = true;
  try {
    if(onlineAuthToken && onlineAuthUser) await logoutAuth();
  } finally {
    logoutDialog.close();
    logoutConfirm.disabled = false;
    logoutCancel.disabled = false;
  }
});
if(authSubmitBtn) authSubmitBtn.addEventListener('click', submitAuthDialog);
if(authLogoutBtn) authLogoutBtn.addEventListener('click', requestLogout);
if(accountProfileOpenBtn) accountProfileOpenBtn.addEventListener('click', () => openAccountEditDialog('profile'));
if(accountProfilePreviewBtn) accountProfilePreviewBtn.addEventListener('click', () => {
  if(!onlineAuthUser){ openAuthDialog('login'); return; }
  closeAuthDialog();
  openMemberProfile(onlineAuthUser, 'self');
});
if(accountUsernameOpenBtn) accountUsernameOpenBtn.addEventListener('click', () => openAccountEditDialog('username'));
if(accountEmailOpenBtn) accountEmailOpenBtn.addEventListener('click', () => openAccountEditDialog('email'));
if(accountPasswordOpenBtn) accountPasswordOpenBtn.addEventListener('click', () => openAccountEditDialog('password'));
if(accountDeleteOpenBtn) accountDeleteOpenBtn.addEventListener('click', () => openAccountEditDialog('delete'));
if(emailNotificationsSaveBtn) emailNotificationsSaveBtn.addEventListener('click', saveEmailNotificationSettings);
if(accountProfileAvatarInput) accountProfileAvatarInput.addEventListener('change', updateAccountProfileAvatarSelection);
if(accountProfileAvatarRemoveBtn) accountProfileAvatarRemoveBtn.addEventListener('click', removeAccountProfileAvatar);
if(accountProfileAboutInput) accountProfileAboutInput.addEventListener('input', updateAccountProfileAboutCount);
[dailyLowTimeEmailCheckbox, dailyTurnEmailCheckbox, dailyResultEmailCheckbox, memberNewsEmailCheckbox, tournamentEmailCheckbox].forEach(input => {
  if(input) input.addEventListener('change', () => setEmailNotificationsStatus('Änderung noch nicht gespeichert.', ''));
});
if(accountEditCancelBtn) accountEditCancelBtn.addEventListener('click', () => closeAccountEditDialog(true));
if(accountEditSubmitBtn) accountEditSubmitBtn.addEventListener('click', submitAccountEdit);
if(authBackdrop) authBackdrop.addEventListener('click', ev => { if(ev.target === authBackdrop) closeAuthDialog(); });
if(accountEditBackdrop) accountEditBackdrop.addEventListener('click', ev => { if(ev.target === accountEditBackdrop) closeAccountEditDialog(true); });
[loginIdentifierInput, loginPasswordInput, registerPasswordRepeatInput].forEach(input => {
  if(input) input.addEventListener('keydown', ev => { if(ev.key === 'Enter' && !ev.isComposing && !ev.repeat) submitAuthDialog(); });
});
[accountUsernamePasswordInput, accountEmailPasswordInput, accountNewPasswordRepeatInput, accountDeleteConfirmationInput].forEach(input => {
  if(input) input.addEventListener('keydown', ev => { if(ev.key === 'Enter') submitAccountEdit(); });
});
document.addEventListener('keydown', ev => {
  if(ev.key === 'Escape' && accountEditBackdrop && !accountEditBackdrop.hidden) closeAccountEditDialog(true);
});

let publicGamesRefreshTimer = null;
loadAuthState();
updateAuthUi();
const initialAuthRefreshPromise = refreshAuthSession();
if(publicGameCheckbox) publicGameCheckbox.addEventListener('change', () => setPublicGamePreference(publicGameCheckbox.checked));
if(ratingRatedBtn) ratingRatedBtn.addEventListener('click', () => setRatingPreference(true));
if(ratingUnratedBtn) ratingUnratedBtn.addEventListener('click', () => setRatingPreference(false));
if(roomPublicGameCheckbox) roomPublicGameCheckbox.addEventListener('change', () => setCurrentRoomPublicGame(roomPublicGameCheckbox.checked));

inviteColorButtons.forEach(btn => btn.addEventListener('click', () => setInviteColorPreference(btn.dataset.inviteColor)));
updateInviteColorUi();
updateRatingPreferenceUi();
updatePublicVisibilityUi();
createOnlineBtn.addEventListener('click', inviteToOnlineGame);
if(copyInviteBtn) copyInviteBtn.addEventListener('click', copyInviteLink);
if(inviteCopyLinkBtn) inviteCopyLinkBtn.addEventListener('click', copyInviteLinkFromDialog);
if(inviteCopyTextBtn) inviteCopyTextBtn.addEventListener('click', () => copyInvitationText(inviteSelectedMember || null));
if(inviteCloseBtn) inviteCloseBtn.addEventListener('click', closeInviteDialog);
if(inviteBackdrop) inviteBackdrop.addEventListener('click', ev => { if(ev.target === inviteBackdrop) closeInviteDialog(); });
if(invitationMessageInput) invitationMessageInput.addEventListener('input', updateInvitationMessageCount);
if(invitationMessageCancelBtn) invitationMessageCancelBtn.addEventListener('click', () => closeInvitationMessageDialog(false));
if(invitationMessageSendBtn) invitationMessageSendBtn.addEventListener('click', submitInvitationMessage);
if(invitationMessageBackdrop) invitationMessageBackdrop.addEventListener('click', ev => { if(ev.target === invitationMessageBackdrop) closeInvitationMessageDialog(false); });
if(memberSearchInput) memberSearchInput.addEventListener('input', scheduleMemberSearch);
if(memberListBtn) memberListBtn.addEventListener('click', loadMemberList);
if(membersSearchInput) membersSearchInput.addEventListener('input', scheduleStandaloneMemberSearch);
membersActivityFilterButtons.forEach(button => button.addEventListener('click', () => setMembersActivityFilter(button.dataset.membersActivity)));
if(membersFavoritesFilterBtn) membersFavoritesFilterBtn.addEventListener('click', toggleMembersFavoritesFilter);
if(membersSortSelect) membersSortSelect.addEventListener('change', () => setMembersSort(membersSortSelect.value));
if(membersRefreshBtn) membersRefreshBtn.addEventListener('click', refreshStandaloneMemberDirectory);
if(membersCloseBtn) membersCloseBtn.addEventListener('click', closeMembersDialog);
if(membersBackdrop) membersBackdrop.addEventListener('click', ev => { if(ev.target === membersBackdrop) closeMembersDialog(); });
document.addEventListener('click', ev => {
  const closeIcon = ev.target instanceof Element ? ev.target.closest('[data-dialog-close-target]') : null;
  if(!closeIcon) return;
  const targetId = String(closeIcon.getAttribute('data-dialog-close-target') || '').trim();
  const targetButton = targetId ? document.getElementById(targetId) : null;
  if(!targetButton) return;
  ev.preventDefault();
  targetButton.click();
});
document.addEventListener('keydown', ev => {
  if(ev.key !== 'Escape') return;
  if(invitationMessageBackdrop && !invitationMessageBackdrop.hidden) closeInvitationMessageDialog(false);
  else if(membersBackdrop && !membersBackdrop.hidden) closeMembersDialog();
  else if(inviteBackdrop && !inviteBackdrop.hidden) closeInviteDialog();
});
startOnlineBtn.addEventListener('click', startOnlineGame);
if(offerDrawBtn) offerDrawBtn.addEventListener('click', handleDrawButtonClick);
if(declineDrawBtn) declineDrawBtn.addEventListener('click', handleDeclineDrawButtonClick);
if(resignBtn) resignBtn.addEventListener('click', handleResignButtonClick);
if(resignCancelBtn) resignCancelBtn.addEventListener('click', () => closeResignDialog());
if(resignConfirmBtn) resignConfirmBtn.addEventListener('click', confirmResignation);
if(resignBackdropEl) resignBackdropEl.addEventListener('click', event => {
  if(event.target === resignBackdropEl) closeResignDialog();
});
document.addEventListener('keydown', event => {
  if(event.key === 'Escape' && resignBackdropEl && !resignBackdropEl.hidden){
    event.preventDefault();
    closeResignDialog();
  }
});

function installPieceDragInput(container,mode){
  if(!container || !window.PointerEvent) return;
  container.addEventListener('pointerdown',event => beginPiecePointer(event,container,mode));
  container.addEventListener('click',suppressClickAfterPieceDrag,true);
  container.addEventListener('dragstart',event => event.preventDefault());
}

const boardPinchZoom = installBoardPinchZoom([boardEl,variationBoardEl,document.getElementById('weeklyBoard')],() => cancelActivePieceDrag());
installPieceDragInput(boardEl,'main');
installPieceDragInput(variationBoardEl,'variation');
installPieceDragInput(document.getElementById('weeklyBoard'),'weekly');
document.addEventListener('pointermove',movePiecePointer,{passive:false});
document.addEventListener('pointerup',event => endPiecePointer(event,true),{passive:false});
document.addEventListener('pointercancel',event => endPiecePointer(event,false),{passive:false});
window.addEventListener('blur',() => cancelActivePieceDrag());
