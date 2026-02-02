import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { PutCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({});

export const handler = async (event) => {
  try {
    const data = JSON.parse(event.body);

    await client.send(
      new PutCommand({
        TableName: "FocusFlowSessions",
        Item: {
          sessionID: data.sessionId,
          focusTime: data.focusTime,
          breakCount: data.breakCount,
          date: data.date
        }
      })
    );

    return {
      statusCode: 200,
      headers: {
        "Access-Control-Allow-Origin": "*"
      },
      body: JSON.stringify({ message: "Session saved successfully" })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};
