import React from "react";
import {
  Card,
  CardBody,
  HeadingText
} from "nr1";

const EmptyState: React.FC = () => (
  <Card className="EmptyState">
    <CardBody className="EmptyState-cardBody">
      <HeadingText
        spacingType={[HeadingText.SPACING_TYPE.LARGE]}
        type={HeadingText.TYPE.HEADING_3}
      >
        Please configure your NRQL query and Account ID to display unique values.
      </HeadingText>
    </CardBody>
  </Card>
);

export default EmptyState;
