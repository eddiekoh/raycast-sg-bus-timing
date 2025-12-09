import { ActionPanel, Action, Icon, List,showHUD, getPreferenceValues } from "@raycast/api";
import { useCachedPromise, runAppleScript } from "@raycast/utils";
import { useEffect, useState } from "react";
import BusTiming from "./busTiming";



export default function Command() {
  const [nearby, setNearBy] = useState({});
  const [token, setToken] = useState<string | null>(null);
  const [location, setLocation] = useState<string | null>(null);
  const preferences = getPreferenceValues<Preferences>();
  
  useEffect(() => {
    async function getToken() {
      try {
        const response = await fetch('https://www.onemap.gov.sg/api/auth/post/getToken',
           {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: preferences.onemapEmail, password: preferences.onemapPass }),
        }
        );
      
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setToken(data.access_token);
      } catch (error) {
        setNearBy({
          error: error instanceof Error ? error : new Error("Something went wrong"),
        });
      }
    }
    getToken();
  }, []);

  useEffect(() => {
    async function getLatLong () {
        const res = await runAppleScript(
          `
        tell application "Shortcuts Events"
            set theResult to run shortcut "${preferences.shortcut}"
        end tell
        return theResult
        `,
        );
        setLocation(JSON.parse(res));
      }
      
      getLatLong();
      
  }, [])


// tell application "Shortcuts Events"
//     run shortcut "Your Shortcut Name"
// end tell

    useEffect(() => {
    if (!token || !location) return; // wait until token is ready

    async function fetchProtectedData() {
      try {
        const res = await fetch(`https://www.onemap.gov.sg/api/public/nearbysvc/getNearestBusStops?latitude=${location.lat}&longitude=${location.long}&radius_in_meters=300`, {
          headers: { Authorization: `${token}` },
        });
        const json = await res.json();
        setNearBy({items: json});

      } catch (error) {
        setNearBy({
          error: error instanceof Error ? error : new Error("Something went wrong"),
        });
      }
    }

    fetchProtectedData();
  }, [token, location]); // only runs when token changes

  return (
    <List isLoading={!nearby.items && !nearby.error}>
      {nearby.items && (nearby.items).map((item) => (
        <List.Item
          key={`${item.id}`}
          // icon={item.icon}
          title={item.name}
          subtitle={item.road}
          accessories={[{ icon: Icon.ArrowRightCircleFilled}]}
          actions={
            <ActionPanel>
              <Action.Push title="Open" target={<BusTiming busStop={`${item.id}`} />} />
            </ActionPanel>
          }
        />
      ))}
    </List>
  );
}
