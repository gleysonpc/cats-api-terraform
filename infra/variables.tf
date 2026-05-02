# infra/variables.tf
variable "aws_region" {
  default = "us-east-1"
}

variable "project_name" {
  default = "vision2-api"
}

variable "environment" {
  default = "production"
}

# Set > 0 to keep warm execution environments (reduces cold starts; extra Lambda billing).
variable "lambda_provisioned_concurrency" {
  type        = number
  default     = 0
  description = "Provisioned concurrency units for the API Lambda. 0 disables (uses $LATEST). > 0 publishes a version, alias 'live', and routes API Gateway through that alias."

  validation {
    condition     = var.lambda_provisioned_concurrency >= 0 && var.lambda_provisioned_concurrency <= 1000
    error_message = "lambda_provisioned_concurrency must be between 0 and 1000."
  }
}