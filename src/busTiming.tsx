import { Color, Detail, getPreferenceValues, Icon, List } from "@raycast/api";
import { useEffect, useState } from "react";

export default function BusTiming({busStop}) {
  const [busInfo, setBusInfo] = useState();

  useEffect(() => {
    async function busInfo() {
      const preferences = getPreferenceValues<Preferences>();
      try {
        const response = await fetch(`https://datamall2.mytransport.sg/ltaodataservice/v3/BusArrival?BusStopCode=${busStop}`,
          {
          method: "GET",
          headers: { 
            "Content-Type": "application/json",
            "AccountKey": preferences.ltaKey
           }
        }
        );
      
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        let buses = data.Services.map(item => {
          const timeNow = new Date();
          let b1 = { tag: { value: "-", color: Color.PrimaryText}};
          let b2 = { tag: { value: "-", color: Color.PrimaryText}};
          let b3 = { tag: { value: "-", color: Color.PrimaryText}};
          
          if(item.NextBus) {
            let b = item.NextBus;
            const arrival = new Date(b.EstimatedArrival);
            let color = Color.Green;
            if(b.Load === "SDA") {
              color = Color.Yellow;
            } else if(b.Load === "LSD") {
              color = Color.Red;
            }

            let tt = getToolTips(b.Type);
            b1 = { tag: { value: getMinutesDifference(timeNow, arrival), color }, tooltip: tt}
          }

          if(item.NextBus2) {
            let b = item.NextBus2;
            const arrival = new Date(b.EstimatedArrival);
            let color = Color.Green;
            if(b.Load === "SDA") {
              color = Color.Yellow;
            } else if(b.Load === "LSD") {
              color = Color.Red;
            }
            let tt = getToolTips(b.Type);
            b2 = { tag: { value: getMinutesDifference(timeNow, arrival), color}, tooltip: tt}
          }

          if(item.NextBus3) {

            
            let b = item.NextBus3;
            const arrival = new Date(b.EstimatedArrival);
            let color = Color.Green;
            if(b.Load === "SDA") {c
              color = Color.Yellow;
            } else if(b.Load === "LSD") {
              color = Color.Red;
              
            }

            let tt = getToolTips(b.Type);
            b3 = { tag: { value: getMinutesDifference(timeNow, arrival), color }, tooltip: tt}
          }

          // const bus2 = new Date(item.NextBus2.EstimatedArrival);
          // const bus3 = new Date(item.NextBus3.EstimatedArrival);
          // b1 = { tag: { value: getMinutesDifference(timeNow,bus1), color: item.NextBus.Load === "SEA" ? Color.Green : Color.Red }}
          // b2 = { tag: { value: getMinutesDifference(timeNow,bus2), color: item.NextBus2.Load === "SEA" ? Color.Green : Color.Red }}
          // b3 = { tag: { value: getMinutesDifference(timeNow,bus3), color: item.NextBus3.Load === "SEA" ? Color.Green : Color.Red }}



          return { ...item, 
            b1,
            b2,
            b3 };;
        });

        setBusInfo(buses);
      } catch (error) {
        setBusInfo({
          error: error instanceof Error ? error : new Error("Something went wrong"),
        });
      }
    }
    busInfo();
  }, []);


  return ( 
  <List>
      {busInfo && (busInfo).map((item) => (
        <List.Item
          key={`${item.ServiceNo}`}
          // icon={item.icon}
          title={item.ServiceNo}
          // subtitle={item.NextBus.EstimatedArrival}
          accessories={[
            item.b1,
            item.b2,
            item.b3
            ]}
          // actions={
          //   <ActionPanel>
          //     <Action.Push title="Open" target={<BusTiming busStop={`${item.id}`} />} />
          //   </ActionPanel>
          // }
        />
      ))}
  </List>);
}


function getMinutesDifference(date1, date2) {
  if(date2 == "Invalid Date") return "-";
  const milliseconds1 = date1.getTime();
  const milliseconds2 = date2.getTime();

  const differenceInMilliseconds = Math.abs(milliseconds2 - milliseconds1);
  const differenceInMinutes = differenceInMilliseconds / (1000 * 60);

  return "" + Math.round(differenceInMinutes); // Return rounded minutes
}

function getToolTips(type: string) {
      if(type === "SD") {
        return "Single Deck";

      } else if(type === "DD") {
        return "Double Deck";

      } else if(type === "BD") {
        return "Bendy";
      } 
}