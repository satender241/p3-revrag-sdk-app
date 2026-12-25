// A small line at the bottom of every screen: is the agent shown here, and why?
// It makes "show the agent only on the screens you choose" easy to check.
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { agentIsSetUp, onDecisionChange, readDecision } from "./revrag.js";

const REASONS = {
  dashboard_shown: "the dashboard shows it on this screen",
  dashboard_hidden: "the dashboard hides or blocks it on this screen",
  no_screen_rule: "this screen has no rule on the dashboard yet",
  no_rules: "no dashboard rules received yet",
  never_here: "this screen is excluded",
};

export default function AgentStatus() {
  const { pathname } = useLocation();
  const [decision, setDecision] = useState(readDecision);

  useEffect(() => {
    const update = () => setDecision(readDecision());
    update();
    return onDecisionChange(update);
  }, [pathname]);

  let text = "Agent: off. Add the test agent id to .env (see README).";
  if (agentIsSetUp) {
    const shown = decision?.visible;
    text = `Agent: ${shown ? "shown" : "hidden"} here, because ${REASONS[decision?.reason] || "it is still starting"}. Screen name: ${decision?.screenKey || pathname}`;
  }
  return <footer className="agent-status">{text}</footer>;
}
