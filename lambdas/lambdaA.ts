/* eslint-disable import/extensions, import/no-absolute-path */
import { SNSHandler } from "aws-lambda";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { DBEventItem, Event, VenueType, EventType  } from "../shared/types";
import { createDDbDocClient } from "../shared/db";

const ddbDocClient = createDDbDocClient();

export const handler: SNSHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));
  const message = JSON.parse(event.Records[0].Sns.Message);

  const venueType =
    event.Records[0].Sns.MessageAttributes.venue_type.Value as VenueType;

  const eventType =
    event.Records[0].Sns.MessageAttributes.event_type.Value as EventType;

  // Reject sport events held in theatre venues.
  if (eventType === "Sport" && venueType === "Theatre") {
    throw new Error("A Sport event cannot be held in a Theatre venue.");
  }
  const item: DBEventItem = {
    ...message,
    venueType: venueType,
    eventType: eventType,
  };

  await ddbDocClient.send(
    new PutCommand({
      TableName: process.env.TABLE_NAME,
      Item: item,
    })
  );
};
