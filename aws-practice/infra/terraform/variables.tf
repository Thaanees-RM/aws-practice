variable "project_name" {
  description = "Project name prefix"
  type        = string
  default     = "aws-practice"
}

variable "aws_region" {
  description = "Region to deploy"
  type        = string
  default     = "ap-south-1"
}

variable "message_param_name" {
  description = "SSM Parameter name for the hello message"
  type        = string
  default     = "/aws-practice/message"
}
