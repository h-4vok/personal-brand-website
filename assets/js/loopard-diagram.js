import { animate } from "animejs/animation";
import { createTimer } from "animejs/timer";

const diagram = document.querySelector(".loop-diagram");
const scenes = diagram ? [...diagram.querySelectorAll(".loop-scene")] : [];

if (scenes.length > 1 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  let active = 0;

  createTimer({
    duration: 7600,
    loop: true,
    onLoop: () => {
      const next = (active + 1) % scenes.length;
      animate(scenes[active], {
        opacity: 0,
        duration: 300,
        ease: "inOutQuad",
        onComplete: () => animate(scenes[next], { opacity: 1, duration: 300, ease: "inOutQuad" }),
      });
      active = next;
    },
  });
}


const eventList = document.querySelector(".events");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const workflowTeam = document.querySelector(".workflow-team");
const workflowMap = document.querySelector(".workflow-map");

if (workflowMap && "ResizeObserver" in window) {
  const workspace = workflowMap.querySelector(".workflow-workspace .workflow-card");
  const reviews = [...workflowMap.querySelectorAll(".workflow-reviews .workflow-card")];
  const feedback = workflowMap.querySelector(".workflow-feedback");
  const destinations = [...workflowMap.querySelectorAll(".workflow-plan .workflow-card, .workflow-team .workflow-card")];
  const [reviewRoute, feedbackRoute, planArrow, teamArrow] = workflowMap.querySelectorAll(".workflow-routes > path");
  const wideMap = window.matchMedia("(width >= 1150px)");

  const observer = new ResizeObserver(() => {
    const map = workflowMap.getBoundingClientRect();
    const position = (element) => {
      const card = element.getBoundingClientRect();
      return {
        left: card.left - map.left,
        right: card.right - map.left,
        top: card.top - map.top,
        bottom: card.bottom - map.top,
        x: card.left - map.left + card.width / 2,
        y: card.top - map.top + card.height / 2,
      };
    };
    const build = position(workspace);
    const [first, second] = reviews.map(position);
    const [plan, team] = destinations.map(position);
    const reviewY = first.top - 9;
    const feedbackY = position(feedback).top - 7;
    const stacked = first.top !== second.top;

    if (wideMap.matches) {
      reviewRoute.setAttribute("d", `M${build.x} ${build.bottom}V${reviewY} M${Math.min(build.x, first.x)} ${reviewY}H${Math.max(build.x, second.x)} M${first.x} ${reviewY}V${first.top} M${second.x} ${reviewY}V${second.top}`);
      feedbackRoute.setAttribute("d", `M${second.x} ${second.bottom}V${feedbackY}H${plan.x} M${first.x} ${first.bottom}V${feedbackY}`);
      planArrow.setAttribute("d", `M${plan.x} ${feedbackY}V${plan.bottom + 1}`);
      teamArrow.setAttribute("d", `M${team.x} ${feedbackY}V${team.bottom + 1}`);
    } else {
      const leftRail = team.left / 2;
      const rightRail = (build.right + map.width) / 2;
      const planSharesRow = plan.left > team.left;
      const planEntryY = planSharesRow ? (plan.bottom + team.top) / 2 : plan.y;
      const reviewBranch = stacked
        ? `V${second.y}H${second.right} M${rightRail} ${first.y}H${first.right}`
        : `V${reviewY}H${first.x}V${first.top} M${second.x} ${reviewY}V${second.top}`;
      const feedbackBranch = stacked
        ? `M${second.left} ${second.y}H${leftRail}V${planEntryY} M${first.left} ${first.y}H${leftRail}`
        : `M${second.x} ${second.bottom}V${feedbackY}H${leftRail}V${planEntryY} M${first.x} ${first.bottom}V${feedbackY}`;
      reviewRoute.setAttribute("d", `M${build.right} ${build.y}H${rightRail}${reviewBranch}`);
      feedbackRoute.setAttribute("d", feedbackBranch);
      planArrow.setAttribute("d", planSharesRow
        ? `M${leftRail} ${planEntryY}H${(plan.left + plan.x) / 2}V${plan.bottom + 1}`
        : `M${leftRail} ${planEntryY}H${plan.left - 1}`);
      teamArrow.setAttribute("d", `M${leftRail} ${team.y}H${team.left - 1}`);
    }
  });
  [workflowMap, workspace, feedback, ...reviews, ...destinations].forEach((element) => observer.observe(element));
}

if (workflowTeam && !reduceMotion && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      workflowTeam.classList.add("is-in-view");
      observer.disconnect();
    }
  }, { threshold: 0.45 });
  observer.observe(workflowTeam);
}

if (eventList && !reduceMotion && "IntersectionObserver" in window) {
  eventList.querySelectorAll("li").forEach((row, index) => row.style.setProperty("--event-index", index));
  eventList.classList.add("is-animating");
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      eventList.classList.add("is-visible");
      observer.disconnect();
    }
  }, { threshold: 0.2 });
  observer.observe(eventList);
}
