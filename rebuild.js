const readingBar = document.querySelector('.r-progress');
const story = document.querySelector('.r-story');
const stageLabel = document.querySelector('#r-current');
const steps = [...story.querySelectorAll('[data-stage]')];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const driveArm = story.querySelector('.r-drive-arm');
const armRepair = story.querySelector('.r-arm-repair');
let frame;
let currentStage = -1;
function updateStory() {
  frame = null;
  const pageHeight = document.documentElement.scrollHeight - innerHeight;
  readingBar.style.setProperty('--reading', pageHeight > 0 ? scrollY / pageHeight : 0);
  const marker = innerHeight * .55;
  const first = steps[0].getBoundingClientRect();
  const last = steps.at(-1).getBoundingClientRect();
  const progress = Math.max(0, Math.min(1, (marker - first.top) / (last.bottom - first.top)));
  // Interpolate continuously between the photographed outer and inner tracks.
  const angle = reducedMotion.matches ? 0 : 22 - 28 * progress;
  driveArm.style.transform = `rotate(${angle}deg)`;
  armRepair.style.opacity = reducedMotion.matches ? '0' : '1';
  story.style.setProperty('--stage', progress);
  let active = 0;
  steps.forEach((step, index) => {
    if (step.getBoundingClientRect().top <= marker) active = index;
  });
  if (active !== currentStage) {
    currentStage = active;
    steps.forEach((step, index) => step.toggleAttribute('data-active', index === active));
    stageLabel.textContent = steps[active].dataset.stage;
  }
}
function scheduleStory() {
  if (frame == null) frame = requestAnimationFrame(updateStory);
}
addEventListener('scroll', scheduleStory, { passive:true });
addEventListener('resize', scheduleStory);
reducedMotion.addEventListener('change', scheduleStory);
scheduleStory();

const compareRange = document.querySelector('.r-compare input');
compareRange.addEventListener('input', () => {
  compareRange.closest('.r-compare').style.setProperty('--split', `${compareRange.value}%`);
});

const taskPreview = document.querySelector('.r-task-preview');
const defaultTask = taskPreview.innerHTML;
let taskEntrance;
document.querySelector('.r-boot-choice fieldset').addEventListener('change', event => {
  taskPreview.innerHTML = event.target.value === 'restore'
    ? '<p><strong>Restore the baseline image</strong></p><ol><li>Start the live environment.</li><li>Locate the baseline and verify the target partition.</li><li>Restore the image over the Windows partition.</li></ol>'
    : defaultTask;
  taskEntrance?.cancel();
  if (!reducedMotion.matches) {
    taskEntrance = taskPreview.animate([{ opacity: .25 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
  }
});
