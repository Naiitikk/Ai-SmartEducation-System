resource "aws_db_subnet_group" "rds_subnet" {
  name       = "${var.prefix}-rds-subnet"
  subnet_ids = aws_subnet.private[*].id
  tags = { Name = "${var.prefix}-rds-subnet" }
}

resource "aws_security_group" "rds_sg" {
  name   = "${var.prefix}-rds-sg"
  vpc_id = aws_vpc.main.id

  ingress {
    from_port       = 5432
    to_port         = 5432
    protocol        = "tcp"
    security_groups = [aws_security_group.alb_sg.id]
    description     = "Allow DB from ALB/Tasks"
  }

  egress { from_port = 0; to_port = 0; protocol = "-1"; cidr_blocks = ["0.0.0.0/0"] }
  tags = { Name = "${var.prefix}-rds-sg" }
}

resource "aws_rds_cluster" "aurora" {
  count = var.create_aurora ? 1 : 0

  cluster_identifier    = "${var.prefix}-aurora-${var.environment}"
  engine                = "aurora-postgresql"
  master_username       = var.db_username
  master_password       = var.db_password
  db_subnet_group_name  = aws_db_subnet_group.rds_subnet.name
  vpc_security_group_ids = [aws_security_group.rds_sg.id]
  skip_final_snapshot   = true
}

resource "aws_rds_cluster_instance" "aurora_instances" {
  count = var.create_aurora ? 1 : 0

  identifier         = "${var.prefix}-aurora-01"
  cluster_identifier = aws_rds_cluster.aurora[0].id
  instance_class     = "db.t4g.small"
  engine             = aws_rds_cluster.aurora[0].engine
  publicly_accessible = false
}
