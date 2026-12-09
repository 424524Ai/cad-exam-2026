/* eslint-disable import/extensions, import/no-absolute-path */
import { Handler } from "aws-lambda";
import { UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { unmarshall } from "@aws-sdk/util-dynamodb";
import { Order } from "../shared/types";
import { createDDbDocClient } from "../shared/db";

const ddbDocClient = createDDbDocClient();
export const handler: Handler = async (event) => {
  console.log("Event ", JSON.stringify(event));

  for (const record of event.Records) {
    if (record.eventName === "INSERT" && record.dynamodb?.NewImage) {
      const order = unmarshall(
        record.dynamodb.NewImage as any
      ) as Order;

      // Increase the number of tickets sold.
      await ddbDocClient.send(
        new UpdateCommand({
          TableName: process.env.TABLE_NAME,
          Key: {
            id: order.detail.eventId,
          },
          UpdateExpression: "ADD ticketsSold :quantity",
          ExpressionAttributeValues: {
            ":quantity": order.detail.quantity,
          },
        })
      );
    }
  }
};
